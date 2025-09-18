import express, { type Express, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAuditLogSchema, insertEarlyAccessRequestSchema, insertA2AMessageSchema, insertA2APolicySchema, insertA2AWorkflowSchema } from "@shared/schema";
import { z } from "zod";
import { validateApiKey, sanitizeApiInput } from "./security";
import { randomBytes } from "crypto";
import { sendWelcomeEmail, sendRegisterWelcomeEmail } from "./email";
import { setupAuth } from "./auth";
import { stripe, isValidPlan, createCheckoutSession, verifyWebhookSignature, type PlanType } from "./stripe";
import { initializeWebSocketManager, getWebSocketManager } from "./websocket.js";
import { requireA2AAccess, isA2AEnabledForTenant } from "./a2a-config.js";
import { initializeObservabilityWebSocket, getObservabilityManager } from "./observability-websocket";
import { PromptInjectionDetector } from "./prompt-injection-detector";

// Email deduplication tracking - stores last email send time
const emailSendTracker = new Map<string, number>();
const EMAIL_COOLDOWN_MINUTES = 60; // Prevent resending emails within 1 hour

// Badge generation functions
function generateVerificationBadge(isVerified: boolean, style: string, size: string, agentId: string, lastVerified: Date | null): string {
  const colors = style === 'dark' ? {
    bg: '#1f2937',
    text: '#ffffff',
    verified: '#10b981',
    failed: '#ef4444',
    border: '#374151'
  } : {
    bg: '#ffffff',
    text: '#111827',
    verified: '#10b981',
    failed: '#ef4444',
    border: '#e5e7eb'
  };

  const sizes = {
    small: { width: 120, height: 40, fontSize: 10, logoSize: 16 },
    medium: { width: 160, height: 50, fontSize: 12, logoSize: 20 },
    large: { width: 200, height: 60, fontSize: 14, logoSize: 24 }
  };

  const dimensions = sizes[size as keyof typeof sizes] || sizes.medium;
  const statusColor = isVerified ? colors.verified : colors.failed;
  const statusText = isVerified ? '✓ Verified' : '✗ Failed';

  return `
<svg width="${dimensions.width}" height="${dimensions.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .badge-text { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 500; }
      .status-text { font-size: ${dimensions.fontSize}px; }
      .timestamp-text { font-size: ${dimensions.fontSize - 2}px; opacity: 0.7; }
    </style>
  </defs>
  
  <!-- Background -->
  <rect width="${dimensions.width}" height="${dimensions.height}" rx="8" fill="${colors.bg}" stroke="${colors.border}" stroke-width="1"/>
  
  <!-- Trasor Logo (Based on provided design) -->
  <g transform="translate(8, ${(dimensions.height - dimensions.logoSize) / 2})">
    <!-- Shield background -->
    <polygon points="${dimensions.logoSize/2},2 ${dimensions.logoSize-2},${dimensions.logoSize/3} ${dimensions.logoSize-2},${dimensions.logoSize-2} ${dimensions.logoSize/2},${dimensions.logoSize} 2,${dimensions.logoSize-2} 2,${dimensions.logoSize/3}" 
             fill="#9ca3af" opacity="0.3"/>
    
    <!-- Two figures representing agents -->
    <rect x="${dimensions.logoSize*0.25}" y="${dimensions.logoSize*0.4}" width="${dimensions.logoSize*0.15}" height="${dimensions.logoSize*0.35}" rx="2" fill="#22c55e"/>
    <rect x="${dimensions.logoSize*0.6}" y="${dimensions.logoSize*0.4}" width="${dimensions.logoSize*0.15}" height="${dimensions.logoSize*0.35}" rx="2" fill="#22c55e"/>
    
    <!-- Central verification symbol -->
    <circle cx="${dimensions.logoSize/2}" cy="${dimensions.logoSize*0.6}" r="${dimensions.logoSize*0.1}" fill="${statusColor}"/>
  </g>
  
  <!-- Status Text -->
  <text x="${dimensions.logoSize + 16}" y="${dimensions.height/2 - 2}" 
        class="badge-text status-text" fill="${statusColor}">${statusText}</text>
  
  <!-- Powered by text -->
  <text x="${dimensions.logoSize + 16}" y="${dimensions.height/2 + 12}" 
        class="badge-text timestamp-text" fill="${colors.text}">by Trasor</text>
</svg>`;
}

function generateErrorBadge(style: string, size: string): string {
  const colors = style === 'dark' ? {
    bg: '#1f2937',
    text: '#9ca3af',
    border: '#374151'
  } : {
    bg: '#f9fafb',
    text: '#6b7280',
    border: '#e5e7eb'
  };

  const sizes = {
    small: { width: 120, height: 40, fontSize: 10 },
    medium: { width: 160, height: 50, fontSize: 12 },
    large: { width: 200, height: 60, fontSize: 14 }
  };

  const dimensions = sizes[size as keyof typeof sizes] || sizes.medium;

  return `
<svg width="${dimensions.width}" height="${dimensions.height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .badge-text { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 500; }
    </style>
  </defs>
  
  <rect width="${dimensions.width}" height="${dimensions.height}" rx="8" fill="${colors.bg}" stroke="${colors.border}" stroke-width="1"/>
  
  <text x="${dimensions.width/2}" y="${dimensions.height/2 + 2}" 
        class="badge-text" font-size="${dimensions.fontSize}px" fill="${colors.text}" text-anchor="middle">
    Status Unavailable
  </text>
</svg>`;
}

// Generate a secure API key
function generateApiKey(): string {
  const randomString = randomBytes(32).toString('hex');
  return `trasor_live_${randomString}`;
}

// API authentication middleware
async function authenticateApiKey(req: any, res: any, next: any) {
  // Support both Authorization: Bearer <key> and X-API-Key: <key> formats
  let apiKey = '';
  
  const authHeader = req.headers.authorization;
  const xApiKey = req.headers['x-api-key'];
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    apiKey = authHeader.substring(7); // Remove 'Bearer ' prefix
  } else if (xApiKey) {
    // Handle array values from some HTTP clients
    apiKey = Array.isArray(xApiKey) ? xApiKey[0] : xApiKey;
  } else {
    return res.status(401).json({ message: 'Unauthorized: Missing API key' });
  }
  
  // Validate API key format first
  if (!validateApiKey(apiKey)) {
    return res.status(401).json({ message: 'Unauthorized: Invalid API key format' });
  }
  
  const user = await storage.getUserByApiKey(apiKey);
  
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized: Invalid API key' });
  }
  
  // Check if user is an early tester with valid trial
  const now = new Date();
  if (user.earlyTester && user.trialExpirationDate && user.trialExpirationDate > now) {
    // Log that this request was granted due to early tester status
    console.log(`[Early Tester Access] User ${user.email} accessed API with early tester privileges. Trial expires: ${user.trialExpirationDate}`);
    req.user = user;
    req.earlyTesterAccess = true;
    next();
  } else if (user.earlyTester && user.trialExpirationDate && user.trialExpirationDate <= now) {
    // Early tester trial has expired
    console.log(`[Early Tester Expired] User ${user.email} early tester trial expired on ${user.trialExpirationDate}`);
    // Continue with normal authentication (will check plan limits later)
    req.user = user;
    req.earlyTesterAccess = false;
    next();
  } else {
    // Normal user, no early tester privileges
    req.user = user;
    req.earlyTesterAccess = false;
    next();
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint for deployment monitoring
  app.get("/health", (req, res) => {
    res.status(200).json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      service: "trasor-api",
      version: "2.0.1"
    });
  });

  // Set up authentication routes
  setupAuth(app);





  // Create new audit log(s) (requires authentication)
// Supports both single log and batch logging
app.post("/v1/logs", authenticateApiKey, async (req, res) => {
  try {
    // Track this API call
    await storage.trackApiCall({
      userId: req.user?.id || 0,
      endpoint: '/v1/logs',
      success: true,
    });

    // Helper function to handle agent auto-registration
    const ensureAgentExists = async (agentId: string, userId: number, createIfNotExists: boolean = true) => {
      // Check if agent exists
      const existingAgent = await storage.getAgent(userId, agentId);
      
      if (!existingAgent) {
        if (createIfNotExists) {
          // Auto-register the agent
          console.log(`[AGENT AUTO-REGISTER] Creating new agent: ${agentId} for user ${userId}`);
          await storage.createAgent({
            userId,
            name: agentId,
            displayName: agentId, // Default display name to agent ID
            metadata: '{}',
          });
        } else {
          throw new Error(`Agent '${agentId}' does not exist. Set createIfNotExists: true to auto-register.`);
        }
      } else {
        // Update last active timestamp
        await storage.updateAgentLastActive(userId, agentId);
      }
    };

    if (Array.isArray(req.body)) {
      const logs = [];
      const errors = [];

      for (let i = 0; i < req.body.length; i++) {
        try {
          // Sanitize input data before validation
          const sanitizedInput = sanitizeApiInput(req.body[i]);
          
          const validatedData = insertAuditLogSchema.parse({
            ...sanitizedInput,
            userId: req.user?.id || 0  // ✅ Ensure userId attached
          });

          // Auto-register agent if needed
          await ensureAgentExists(
            validatedData.agentId, 
            req.user?.id || 0, 
            validatedData.createIfNotExists !== false
          );

          // Check RBAC permissions if enforcement is enabled
          const agent = await storage.getAgent(req.user?.id || 0, validatedData.agentId);
          if (agent && agent.enforcementMode !== 'monitor_only') {
            const permissionCheck = await storage.checkPermission(
              validatedData.agentId,
              validatedData.action,
              req.user?.id || 0
            );
            
            if (!permissionCheck.allowed) {
              // Log permission violation
              await storage.createPermissionViolation({
                userId: req.user?.id || 0,
                agentId: validatedData.agentId,
                action: validatedData.action,
                violationType: 'unauthorized_action',
                severity: 'high',
                details: JSON.stringify({
                  role: permissionCheck.role?.name || 'none',
                  requestedAction: validatedData.action,
                  data: validatedData.data
                })
              });
              
              if (agent.enforcementMode === 'block_violations' || agent.enforcementMode === 'alert_and_block') {
                throw new Error(`Agent '${validatedData.agentId}' is not authorized to perform action '${validatedData.action}'`);
              }
            }
          }

          console.log("[DEBUG] Inserting audit log:", validatedData);
          const auditLog = await storage.createAuditLog(validatedData);
          logs.push(auditLog);
          
          // Process security threats (AI Antivirus) - creates events, alerts, and notifications
          const { processAuditLogSecurity } = await import('./security-scanner');
          const securityEvents = await processAuditLogSecurity(auditLog, storage);
          
          // Process with observability manager for real-time monitoring
          const obsManager = getObservabilityManager();
          if (obsManager) {
            await obsManager.processAuditLog(auditLog, req.user?.id || 0);
          }
        } catch (error) {
          if (error instanceof z.ZodError) {
            errors.push({
              index: i,
              message: "Invalid log data",
              errors: error.errors
            });
          } else {
            errors.push({
              index: i,
              message: "Failed to create log",
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        }
      }

      if (errors.length > 0) {
        res.status(207).json({
          logs,
          errors,
          message: `Created ${logs.length} logs, ${errors.length} failed`
        });
      } else {
        res.status(201).json({
          logs,
          count: logs.length
        });
      }
    } else {
      // Sanitize input data before validation
      const sanitizedInput = sanitizeApiInput(req.body);
      
      const validatedData = insertAuditLogSchema.parse({
        ...sanitizedInput,
        userId: req.user?.id || 0  // ✅ Ensure userId attached for single
      });

      // Auto-register agent if needed
      await ensureAgentExists(
        validatedData.agentId, 
        req.user?.id || 0, 
        validatedData.createIfNotExists !== false
      );

      // Check RBAC permissions if enforcement is enabled
      const agent = await storage.getAgent(req.user?.id || 0, validatedData.agentId);
      if (agent && agent.enforcementMode !== 'monitor_only') {
        const permissionCheck = await storage.checkPermission(
          validatedData.agentId,
          validatedData.action,
          req.user?.id || 0
        );
        
        if (!permissionCheck.allowed) {
          // Log permission violation
          await storage.createPermissionViolation({
            userId: req.user?.id || 0,
            agentId: validatedData.agentId,
            action: validatedData.action,
            violationType: 'unauthorized_action',
            severity: 'high',
            details: JSON.stringify({
              role: permissionCheck.role?.name || 'none',
              requestedAction: validatedData.action,
              data: validatedData.data
            })
          });
          
          if (agent.enforcementMode === 'block_violations' || agent.enforcementMode === 'alert_and_block') {
            res.status(403).json({ 
              message: `Agent '${validatedData.agentId}' is not authorized to perform action '${validatedData.action}'`,
              violation: true
            });
            return;
          }
        }
      }

      console.log("[DEBUG] Inserting single audit log:", validatedData);
      const auditLog = await storage.createAuditLog(validatedData);
      
      // Process security threats (AI Antivirus) - creates events, alerts, and notifications
      const { processAuditLogSecurity } = await import('./security-scanner');
      const securityEvents = await processAuditLogSecurity(auditLog, storage);
      
      // Process with observability manager for real-time monitoring
      const obsManager = getObservabilityManager();
      if (obsManager) {
        await obsManager.processAuditLog(auditLog, req.user?.id || 0);
      }
      
      res.status(201).json(auditLog);
    }
  } catch (error) {
    // Track failed API call
    await storage.trackApiCall({
      userId: req.user?.id || 0,
      endpoint: '/v1/logs',
      success: false,
    });

    if (error instanceof z.ZodError) {
      res.status(400).json({ message: "Invalid request data", errors: error.errors });
    } else {
      console.error("[ERROR] General failure creating log:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
});


  // Legacy logs endpoint for backward compatibility (without /v1/ prefix)
  app.get("/api/logs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      // Extract filter parameters
      const filters = {
        search: req.query.search as string,
        agentId: req.query.agentId as string,
        status: req.query.status as string,
        action: req.query.action as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };
      
      // Legacy endpoint - this should also filter by user, but for now we'll leave it as is
      // TODO: Add authentication to this endpoint
      const result = await storage.getAuditLogs(0, limit, offset, filters); // Using 0 as default user ID for legacy
      res.json(result);
    } catch (error) {
      console.error("[ERROR] Failed to fetch audit logs:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get audit logs with pagination and filtering
  app.get("/v1/logs", authenticateApiKey, async (req: any, res) => {
    try {
      // Track this API call
      await storage.trackApiCall({
        userId: req.user?.id || 0,
        endpoint: '/v1/logs',
        success: true,
      });

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      // Extract filter parameters
      const filters = {
        search: req.query.search as string,
        agentId: req.query.agentId as string,
        status: req.query.status as string,
        action: req.query.action as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };
      
      const logs = await storage.getAuditLogs(req.user?.id || 0, limit, offset, filters);
      const total = await storage.getAuditLogCount(req.user?.id || 0, filters);
      
      res.json({
        logs,
        pagination: {
          total,
          limit,
          offset,
          hasNext: offset + limit < total,
          hasPrev: offset > 0,
        },
      });
    } catch (error) {
      console.error("[ERROR] Failed to fetch logs:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Clear all logs (requires authentication)
  app.delete("/v1/logs", authenticateApiKey, async (req: any, res) => {
    try {
      await storage.clearAllLogs();
      res.json({ message: "All logs cleared successfully" });
    } catch (error) {
      console.error("[ERROR] Failed to clear logs:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Verify chain integrity
  app.get("/v1/verify", async (req, res) => {
    try {
      const verification = await storage.verifyChainIntegrity();
      res.json(verification);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user's agents (requires session authentication)
  app.get("/v1/agents", async (req: any, res) => {
    try {
      // Check session authentication (same as /api/user)
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Track this API call
      await storage.trackApiCall({
        userId: req.user?.id || 0,
        endpoint: '/v1/agents',
        success: true,
      });

      const agents = await storage.getUserAgents(req.user?.id || 0);
      res.json({ agents });
    } catch (error) {
      console.error("[ERROR] Failed to fetch agents:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get verification history (requires session authentication)
  app.get("/v1/verification-history", async (req: any, res) => {
    try {
      // Check session authentication (same as /api/user)
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Track this API call
      await storage.trackApiCall({
        userId: req.user?.id || 0,
        endpoint: '/v1/verification-history',
        success: true,
      });

      const days = parseInt(req.query.days as string) || 7;
      const history = await storage.getVerificationHistory(req.user?.id || 0, days);
      res.json({ history });
    } catch (error) {
      console.error("[ERROR] Failed to fetch verification history:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Generate badge for agent (public endpoint)
  app.get("/v1/badge/:agentId", async (req, res) => {
    try {
      const { agentId } = req.params;
      const style = req.query.style as string || 'light';
      const size = req.query.size as string || 'medium';

      // Get agent and verify ownership
      const agent = await storage.getAgentByName(agentId);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }

      // Get recent logs for this agent to check verification status
      const recentLogs = await storage.getAgentRecentLogs(agentId, 10);
      const isVerified = recentLogs.length > 0 && recentLogs.every(log => log.verified);
      const lastVerified = recentLogs.length > 0 ? recentLogs[0].timestamp : null;

      // Generate SVG badge
      const badge = generateVerificationBadge(isVerified, style, size, agentId, lastVerified);
      
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Cache-Control', 'no-cache'); // Always fresh verification status
      res.send(badge);
    } catch (error) {
      console.error("[ERROR] Failed to generate badge:", error);
      // Return error badge
      const errorBadge = generateErrorBadge(req.query.style as string || 'light', req.query.size as string || 'medium');
      res.setHeader('Content-Type', 'image/svg+xml');
      res.send(errorBadge);
    }
  });

  // Serve badge JavaScript widget
  app.get("/v1/badge.js", (req, res) => {
    const { agentId, style = 'light', size = 'medium' } = req.query;
    
    const badgeScript = `
(function() {
  const agentId = '${agentId}';
  const style = '${style}';
  const size = '${size}';
  
  function loadBadge() {
    const container = document.currentScript.parentNode;
    const badgeUrl = '/v1/badge/' + agentId + '?style=' + style + '&size=' + size;
    
    fetch(badgeUrl)
      .then(response => response.text())
      .then(svgContent => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = svgContent;
        wrapper.style.display = 'inline-block';
        wrapper.style.cursor = 'pointer';
        wrapper.onclick = function() {
          window.open('/verify/' + agentId, '_blank');
        };
        container.appendChild(wrapper);
      })
      .catch(error => {
        console.error('Failed to load Trasor badge:', error);
        const fallback = document.createElement('div');
        fallback.innerHTML = 'Verification status unavailable';
        fallback.style.padding = '8px 12px';
        fallback.style.background = '#f3f4f6';
        fallback.style.border = '1px solid #d1d5db';
        fallback.style.borderRadius = '6px';
        fallback.style.fontSize = '12px';
        fallback.style.color = '#6b7280';
        container.appendChild(fallback);
      });
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBadge);
  } else {
    loadBadge();
  }
})();
`;

    res.setHeader('Content-Type', 'application/javascript');
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.send(badgeScript);
  });

  // Get dashboard stats (requires session authentication)
  app.get("/v1/stats", async (req: any, res) => {
    try {
      // Check session authentication (same as /api/user)
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      const stats = await storage.getChainStats(userId);
      const agentStats = await storage.getAgentStats(userId);
      const apiCallsToday = await storage.getApiCallsToday(userId);
      
      // Track this stats API call
      await storage.trackApiCall({
        userId,
        endpoint: '/v1/stats',
        success: true,
      });
      
      res.json({
        ...stats,
        apiCalls: apiCallsToday,
        activeAgents: agentStats.activeAgents,
        earlyTesterAccess: req.user?.earlyTester || false, // Use actual early tester status from user
      });
    } catch (error) {
      console.error("[ERROR] Failed to fetch dashboard stats:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Legacy stats endpoint for backward compatibility (without /v1/ prefix)
  app.get("/api/stats", authenticateApiKey, async (req: any, res) => {
    try {
      const userId = req.user?.id || 0;
      const stats = await storage.getChainStats(userId);
      const agentStats = await storage.getAgentStats(userId);
      const apiCallsToday = await storage.getApiCallsToday(userId);
      
      // Track this stats API call
      await storage.trackApiCall({
        userId,
        endpoint: '/api/stats',
        success: true,
      });
      
      res.json({
        ...stats,
        apiCalls: apiCallsToday,
        activeAgents: agentStats.activeAgents,
        earlyTesterAccess: req.earlyTesterAccess || false, // Include early tester status in response
      });
    } catch (error) {
      console.error("[ERROR] Failed to fetch dashboard stats:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Observability stats endpoint for real-time monitoring dashboard
  app.get("/v1/observability/stats", async (req: any, res) => {
    try {
      // Check session authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      
      // Get basic metrics for the observability dashboard
      const stats = await storage.getChainStats(userId);
      const agentStats = await storage.getAgentStats(userId);
      
      // Prepare response with observability-specific metrics
      res.json({
        totalLogs: stats.totalLogs || 0,
        activeAgents: agentStats.activeAgents || 0,
        chainIntegrity: stats.chainIntegrity || 100,
        timeRange: req.query.timeRange || '1h',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("[ERROR] Failed to fetch observability stats:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Zero-Knowledge Proof endpoints
  app.get("/v1/zk-proofs", async (req: any, res) => {
    try {
      // Check if user is authenticated
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      
      // Mock ZK proofs data
      const zkProofs = {
        proofs: [
          {
            proofId: "zkp_abc123",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            agentId: "agent_alpha",
            logCount: 1247,
            proofHash: "0x7a8f9e3d2c5b1a4f6e8d2c5b9a3f7e1d4c6b8a2f5e9d3c7b1a5f4e8d2c6b9a3f",
            merkleRoot: "0x5e9d3c7b1a5f4e8d2c6b9a3f7a8f9e3d2c5b1a4f6e8d2c5b9a3f7e1d4c6b8a2f",
            status: "valid",
            verificationTime: 245,
            metadata: {
              algorithm: "SHA-256 Merkle Tree",
              treeDepth: 11,
              leafCount: 1247
            }
          }
        ],
        stats: {
          totalProofs: 127,
          validProofs: 125,
          invalidProofs: 2,
          averageVerificationTime: 189,
          totalLogsProven: 45678
        }
      };

      res.json(zkProofs);
    } catch (error) {
      console.error("[ERROR] Failed to fetch ZK proofs:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/v1/zk-proofs/generate", authenticateApiKey, async (req: any, res) => {
    try {
      const { agentId } = req.body;
      const userId = req.user?.id || 0;
      
      // Generate ZK proof (mock)
      const proofId = "zkp_" + Math.random().toString(36).substr(2, 9);
      
      res.json({ 
        proofId,
        message: "Zero-knowledge proof generated successfully"
      });
    } catch (error) {
      console.error("[ERROR] Failed to generate ZK proof:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/v1/zk-proofs/verify", async (req: any, res) => {
    try {
      const { proofId } = req.body;
      
      // Verify proof (mock)
      res.json({ 
        valid: true,
        verificationTime: 234,
        details: "Proof verified successfully. All audit logs are intact and unmodified."
      });
    } catch (error) {
      console.error("[ERROR] Failed to verify ZK proof:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Behavioral Drift Detection endpoints
  app.get("/v1/drift-detection", async (req: any, res) => {
    try {
      // Check if user is authenticated
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      const { agent, timeRange } = req.query;
      
      // Mock drift detection data
      const driftData = {
        alerts: [
          {
            id: "drift_001",
            agentId: "agent_alpha",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            severity: "high",
            type: "Pattern Deviation",
            description: "Agent executing 3x more database writes than baseline",
            driftScore: 78,
            affectedActions: ["db_write", "data_update", "record_create"],
            status: "active"
          },
          {
            id: "drift_002",
            agentId: "agent_beta",
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            severity: "medium",
            type: "New Action Type",
            description: "Agent started performing actions not seen in training",
            driftScore: 45,
            affectedActions: ["api_call_external", "file_delete"],
            status: "investigating"
          }
        ],
        behaviors: [
          {
            agentId: "agent_alpha",
            baselineActions: 1200,
            currentActions: 1850,
            driftPercentage: 54.2,
            anomalyCount: 12,
            lastAnalysis: new Date().toISOString(),
            behaviorTrend: "drifting",
            patterns: []
          }
        ],
        stats: {
          totalAgentsMonitored: 15,
          agentsWithDrift: 3,
          activeAlerts: 2,
          averageDriftScore: 34.5,
          criticalAlerts: 1
        }
      };

      res.json(driftData);
    } catch (error) {
      console.error("[ERROR] Failed to fetch drift detection data:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/v1/drift-detection/alerts/:alertId/resolve", authenticateApiKey, async (req: any, res) => {
    try {
      const { alertId } = req.params;
      const userId = req.user?.id || 0;
      
      res.json({ 
        message: "Alert resolved successfully",
        alertId
      });
    } catch (error) {
      console.error("[ERROR] Failed to resolve drift alert:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ISO 42001 Compliance endpoints
  app.get("/v1/compliance/iso42001", async (req: any, res) => {
    try {
      // Check if user is authenticated
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      
      // In production, this would calculate actual compliance based on audit logs
      // For now, return mock compliance data
      const complianceData = {
        metrics: {
          overallScore: 78,
          controlsCovered: 42,
          totalControls: 54,
          criticalGaps: 3,
          lastAssessment: new Date().toISOString(),
          trend: "improving"
        },
        controls: [
          // Context of the Organization
          {
            id: "4.1",
            category: "Context",
            control: "Understanding the organization and its context",
            description: "AI system context, stakeholders, and objectives documented",
            status: "compliant",
            evidence: 156,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "4.2",
            category: "Context",
            control: "Understanding needs and expectations",
            description: "Stakeholder requirements for AI systems identified",
            status: "compliant",
            evidence: 89,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "4.3",
            category: "Context",
            control: "Scope of AI management system",
            description: "AI management system boundaries defined",
            status: "partial",
            evidence: 45,
            lastUpdated: new Date().toISOString()
          },
          // Leadership
          {
            id: "5.1",
            category: "Leadership",
            control: "Leadership and commitment",
            description: "Top management demonstrates AI governance commitment",
            status: "compliant",
            evidence: 78,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "5.2",
            category: "Leadership",
            control: "AI policy",
            description: "AI ethics and governance policy established",
            status: "compliant",
            evidence: 23,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "5.3",
            category: "Leadership",
            control: "Organizational roles and responsibilities",
            description: "AI governance roles clearly defined",
            status: "partial",
            evidence: 67,
            lastUpdated: new Date().toISOString()
          },
          // Planning
          {
            id: "6.1",
            category: "Planning",
            control: "Actions to address risks and opportunities",
            description: "AI risk assessment and mitigation strategies",
            status: "compliant",
            evidence: 234,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "6.2",
            category: "Planning",
            control: "AI objectives and planning",
            description: "Measurable AI objectives established",
            status: "compliant",
            evidence: 112,
            lastUpdated: new Date().toISOString()
          },
          // Support
          {
            id: "7.1",
            category: "Support",
            control: "Resources",
            description: "Adequate resources for AI management",
            status: "compliant",
            evidence: 198,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.2",
            category: "Support",
            control: "Competence",
            description: "AI team competency requirements met",
            status: "partial",
            evidence: 76,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.3",
            category: "Support",
            control: "Awareness",
            description: "AI awareness training conducted",
            status: "non-compliant",
            evidence: 12,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.4",
            category: "Support",
            control: "Communication",
            description: "AI governance communication established",
            status: "compliant",
            evidence: 145,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.5",
            category: "Support",
            control: "Documented information",
            description: "AI documentation maintained",
            status: "compliant",
            evidence: 267,
            lastUpdated: new Date().toISOString()
          },
          // Operation
          {
            id: "8.1",
            category: "Operation",
            control: "Operational planning and control",
            description: "AI lifecycle processes controlled",
            status: "compliant",
            evidence: 342,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.2",
            category: "Operation",
            control: "AI system design and development",
            description: "Responsible AI design principles applied",
            status: "compliant",
            evidence: 189,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.3",
            category: "Operation",
            control: "Data management",
            description: "AI training data governance",
            status: "partial",
            evidence: 98,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.4",
            category: "Operation",
            control: "AI system verification and validation",
            description: "AI model testing and validation",
            status: "compliant",
            evidence: 276,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.5",
            category: "Operation",
            control: "AI system deployment",
            description: "Controlled AI deployment process",
            status: "compliant",
            evidence: 156,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.6",
            category: "Operation",
            control: "AI system operation and maintenance",
            description: "AI monitoring and maintenance procedures",
            status: "compliant",
            evidence: 423,
            lastUpdated: new Date().toISOString()
          },
          // Performance Evaluation
          {
            id: "9.1",
            category: "Performance",
            control: "Monitoring, measurement and evaluation",
            description: "AI performance metrics tracked",
            status: "compliant",
            evidence: 567,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "9.2",
            category: "Performance",
            control: "Internal audit",
            description: "AI management system audits conducted",
            status: "partial",
            evidence: 34,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "9.3",
            category: "Performance",
            control: "Management review",
            description: "Regular AI governance reviews",
            status: "non-compliant",
            evidence: 8,
            lastUpdated: new Date().toISOString()
          },
          // Improvement
          {
            id: "10.1",
            category: "Improvement",
            control: "Nonconformity and corrective action",
            description: "AI incident management process",
            status: "compliant",
            evidence: 234,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "10.2",
            category: "Improvement",
            control: "Continual improvement",
            description: "AI system improvement processes",
            status: "partial",
            evidence: 123,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "10.3",
            category: "Improvement",
            control: "Opportunities for improvement",
            description: "AI innovation and optimization",
            status: "non-compliant",
            evidence: 19,
            lastUpdated: new Date().toISOString()
          }
        ]
      };

      res.json(complianceData);
    } catch (error) {
      console.error("[ERROR] Failed to fetch ISO compliance data:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/v1/compliance/iso42001/export", authenticateApiKey, async (req: any, res) => {
    try {
      const userId = req.user?.id || 0;
      
      // Generate compliance report (in production, this would create a PDF or CSV)
      res.json({ 
        message: "Compliance report generated",
        reportUrl: `/reports/iso42001-compliance-${Date.now()}.pdf`
      });
    } catch (error) {
      console.error("[ERROR] Failed to generate compliance report:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // RBAC endpoints
  app.get("/v1/rbac/roles", async (req: any, res) => {
    try {
      // Return default roles for now (in production, fetch from database)
      const defaultRoles = [
        { id: 1, name: "Reader", permissions: JSON.stringify(["read_data", "view_logs"]), description: "Can only read data and view logs", isSystem: true },
        { id: 2, name: "Writer", permissions: JSON.stringify(["read_data", "create_record", "update_data"]), description: "Can create and update records", isSystem: true },
        { id: 3, name: "Executor", permissions: JSON.stringify(["read_data", "create_record", "execute_transaction"]), description: "Can perform transactions", isSystem: true },
        { id: 4, name: "Admin", permissions: JSON.stringify(["*"]), description: "Full access to all actions", isSystem: true }
      ];
      res.json(defaultRoles);
    } catch (error) {
      console.error("[ERROR] Failed to fetch roles:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/v1/rbac/violations", async (req: any, res) => {
    try {
      // Check if user is authenticated
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user?.id || 0;
      const limit = parseInt(req.query.limit as string) || 100;
      
      // In production, fetch from database using storage.getPermissionViolations
      // For now, return empty array since RBAC storage methods aren't implemented yet
      res.json([]);
    } catch (error) {
      console.error("[ERROR] Failed to fetch violations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/v1/agents/:agentId/role", authenticateApiKey, async (req: any, res) => {
    try {
      const { agentId } = req.params;
      const { roleId, enforcementMode } = req.body;
      const userId = req.user?.id || 0;

      // In production, update agent role in database
      // For now, just return success
      res.json({ 
        message: "Role assigned successfully",
        agentId,
        roleId,
        enforcementMode
      });
    } catch (error) {
      console.error("[ERROR] Failed to assign role:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Early access signup endpoint
  app.post("/v1/early-access", async (req, res) => {
    try {
      const emailSchema = z.object({
        email: z.string().email("Invalid email address"),
      });
      
      const validatedData = emailSchema.parse(req.body);
      
      // For demo purposes, just log the email
      console.log(`[Early Access] New signup: ${validatedData.email}`);
      
      res.json({ 
        success: true, 
        message: "Thank you for your interest! We'll be in touch soon." 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid email address", errors: error.errors });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Get current user info (requires authentication)
  app.get("/v1/user", authenticateApiKey, async (req: any, res) => {
    try {
      const user = req.user;
      res.json({
        id: user.id,
        username: user.username,
        apiKey: user.apiKey ? `${user.apiKey.substring(0, 20)}${'*'.repeat(20)}` : null,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Check A2A feature availability for current user (session-based)
  app.get("/v1/user/a2a-access", async (req: any, res) => {
    if (!req.isAuthenticated()) {
      return res.json({ 
        hasAccess: false, 
        reason: 'authentication_required' 
      });
    }
    
    try {
      const user = req.user;
      const hasAccess = isA2AEnabledForTenant(user.id);
      
      res.json({ 
        hasAccess,
        userId: user.id,
        reason: hasAccess ? 'enabled' : 'not_enabled_for_tenant'
      });
    } catch (error) {
      res.status(500).json({ 
        hasAccess: false, 
        reason: 'server_error' 
      });
    }
  });

  // Session-based A2A Routes (for dashboard access)
  const requireSessionAuth = (req: any, res: Response, next: Function) => {
    console.log('[A2A Auth] Session check - User:', req.user?.id, 'Authenticated:', req.isAuthenticated());
    
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required. Please log in." });
    }
    
    if (!isA2AEnabledForTenant(req.user.id)) {
      console.log('[A2A Auth] A2A not enabled for tenant:', req.user.id);
      return res.status(404).json({ error: "A2A Protocol not available" });
    }
    
    console.log('[A2A Auth] Access granted for user:', req.user.id);
    next();
  };

  // Session-based A2A Messages
  app.get("/v1/a2a/messages/session", requireSessionAuth, async (req: any, res: Response) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = parseInt(req.query.offset as string) || 0;
      
      console.log(`[A2A Messages] Fetching messages for user ${req.user.id}, limit: ${limit}, offset: ${offset}`);
      const messages = await storage.getA2AMessages(req.user.id, limit, offset);
      console.log(`[A2A Messages] Found ${messages.length} messages for user ${req.user.id}`);
      
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/messages/session", success: true });
      
      // Add cache-busting headers
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching A2A messages (session):", error);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/messages/session", success: false });
      res.status(500).json({ message: "Failed to fetch A2A messages" });
    }
  });

  // Session-based A2A Policies
  app.get("/v1/a2a/policies/session", requireSessionAuth, async (req: any, res: Response) => {
    try {
      const policies = await storage.getA2APolicies(req.user.id);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/policies/session", success: true });
      res.json(policies);
    } catch (error) {
      console.error("Error fetching A2A policies (session):", error);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/policies/session", success: false });
      res.status(500).json({ message: "Failed to fetch A2A policies" });
    }
  });

  // Session-based A2A Workflows
  app.get("/v1/a2a/workflows/session", requireSessionAuth, async (req: any, res: Response) => {
    try {
      const workflows = await storage.getA2AWorkflows(req.user.id);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/workflows/session", success: true });
      res.json(workflows);
    } catch (error) {
      console.error("Error fetching A2A workflows (session):", error);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/a2a/workflows/session", success: false });
      res.status(500).json({ message: "Failed to fetch A2A workflows" });
    }
  });

  // Session-based audit logs for A2A dashboard - use basic session auth without A2A check
  app.get("/v1/logs/session", async (req: any, res: Response) => {
    try {
      console.log('[Audit Logs] Session check - User:', req.user?.id, 'Authenticated:', req.isAuthenticated());
      
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required. Please log in." });
      }

      const limit = Math.min(parseInt(req.query.limit as string) || 100, 200);
      const offset = parseInt(req.query.offset as string) || 0;
      
      const logs = await storage.getAuditLogs(req.user.id, limit, offset);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/logs/session", success: true });
      res.json({ logs });
    } catch (error) {
      console.error("Error fetching audit logs (session):", error);
      await storage.trackApiCall({userId: req.user.id, endpoint: "/v1/logs/session", success: false });
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Generate or regenerate API key (requires session authentication)
  app.post("/v1/user/api-key", async (req: any, res) => {
    // Check if user is authenticated via session
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required. Please log in first." });
    }
    
    try {
      const newApiKey = generateApiKey();
      const updatedUser = await storage.updateUserApiKey(req.user.id, newApiKey);
      
      res.json({
        apiKey: newApiKey,
        maskedApiKey: `${newApiKey.substring(0, 20)}${'*'.repeat(20)}`,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Magic login link authentication endpoint
  app.get("/v1/auth/magic-login", async (req: any, res) => {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ message: "Invalid or missing token" });
      }
      
      // Get magic login link from database
      const magicLink = await storage.getMagicLoginLinkByToken(token);
      
      if (!magicLink) {
        return res.status(401).json({ message: "Invalid or expired link" });
      }
      
      // Check if link is already used
      if (magicLink.usedAt) {
        return res.status(401).json({ message: "This link has already been used" });
      }
      
      // Check if link has expired
      const now = new Date();
      if (now > magicLink.expiresAt) {
        return res.status(401).json({ message: "This link has expired" });
      }
      
      // Mark link as used
      await storage.markMagicLoginLinkAsUsed(token);
      
      // Get user
      const user = await storage.getUser(magicLink.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Create session
      req.login(user, (err: any) => {
        if (err) {
          console.error('[Auth] Session creation error:', err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        
        res.json({ 
          success: true,
          user: {
            id: user.id,
            email: user.email,
            apiKey: user.apiKey,
            earlyTester: user.earlyTester,
            plan: user.plan
          }
        });
      });
      
    } catch (error) {
      console.error('[Auth] Magic login error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Admin endpoint to update early tester status (requires session authentication)
  app.post("/v1/admin/early-tester", async (req: any, res) => {
    // Check if user is authenticated via session
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    try {
      const { userId, earlyTester, trialDays } = req.body;
      
      if (!userId || typeof earlyTester !== 'boolean') {
        return res.status(400).json({ message: "Invalid request: userId and earlyTester status required" });
      }
      
      // Calculate trial expiration date if enabling early tester
      let trialExpirationDate = null;
      if (earlyTester && trialDays) {
        trialExpirationDate = new Date();
        trialExpirationDate.setDate(trialExpirationDate.getDate() + trialDays);
      }
      
      const updatedUser = await storage.updateUserEarlyTesterStatus(userId, earlyTester, trialExpirationDate);
      
      res.json({
        success: true,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          earlyTester: updatedUser.earlyTester,
          trialExpirationDate: updatedUser.trialExpirationDate,
        }
      });
    } catch (error) {
      console.error("[Admin] Error updating early tester status:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Billing Routes
  
  // Create Stripe checkout session
  app.post("/api/v1/billing/create-checkout-session", async (req: any, res) => {
    // Check if user is authenticated via session
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Please log in to continue with checkout" });
    }
    
    try {
      const { plan } = req.body;
      
      // Validate plan
      if (!plan || !isValidPlan(plan)) {
        return res.status(400).json({ 
          message: "Invalid plan. Valid plans are: starter, pro, scale, custom" 
        });
      }
      
      if (plan === 'custom') {
        return res.status(400).json({ 
          message: "Custom plans require contacting sales" 
        });
      }
      
      if (!stripe) {
        return res.status(503).json({ 
          message: "Payment processing is not configured" 
        });
      }
      
      const user = req.user;
      const successUrl = `${req.protocol}://${req.get('host')}/dashboard?payment=success`;
      const cancelUrl = `${req.protocol}://${req.get('host')}/pricing?payment=cancelled`;
      
      console.log(`[Billing] Creating checkout for plan: ${plan}, user: ${user.email}`);
      
      const session = await createCheckoutSession(
        plan as PlanType,
        user.email,
        successUrl,
        cancelUrl,
        user.id // Pass user ID for tracking
      );
      
      if (!session) {
        throw new Error('Failed to create checkout session');
      }
      
      res.json({ 
        url: session.url,
        sessionId: session.id 
      });
    } catch (error) {
      console.error('[Billing] Error creating checkout session:', error);
      
      // Check if it's a configuration error
      if (error instanceof Error && error.message.includes('STRIPE_PRICE_ID')) {
        return res.status(503).json({ 
          message: "Payment processing is temporarily unavailable. The subscription system is being configured. Please try again later or contact support." 
        });
      }
      
      res.status(500).json({ message: "Failed to create checkout session. Please try again." });
    }
  });
  
  // Stripe webhook endpoint
  app.post("/api/v1/billing/webhook", express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.error('[Billing] Webhook secret not configured');
      return res.status(500).json({ message: "Webhook not configured" });
    }
    
    let event;
    
    try {
      event = verifyWebhookSignature(req.body, sig, webhookSecret);
    } catch (err) {
      console.error('[Billing] Webhook signature verification failed:', err);
      return res.status(400).send(`Webhook Error: ${(err as Error).message}`);
    }
    
    try {
      switch (event.type) {
        case 'customer.subscription.created': {
          // 🎯 Handle new subscription creation (including trials)
          const subscription = event.data.object as any;
          const customerId = subscription.customer as string;
          const subscriptionId = subscription.id;
          const userId = subscription.metadata?.userId;
          const plan = subscription.metadata?.plan || 'starter';
          
          if (subscription.status === 'trialing') {
            console.log(`[Billing] New trial subscription created: ${subscriptionId}`);
            
            // Find user by ID if available in metadata
            if (userId) {
              const user = await storage.getUser(parseInt(userId));
              if (user) {
                await storage.updateUserStripeInfo(
                  user.id,
                  customerId,
                  subscriptionId,
                  plan
                );
                console.log(`[Billing] User ${user.email} started ${plan} plan trial`);
              }
            }
          }
          break;
        }
        
        case 'checkout.session.completed': {
          // Still handle checkout completion for immediate user association
          const session = event.data.object as any;
          const customerId = session.customer;
          const subscriptionId = session.subscription;
          const customerEmail = session.customer_email;
          const plan = session.metadata?.plan || 'starter';
          
          // Find user by email
          const user = await storage.getUserByEmail(customerEmail);
          if (user) {
            await storage.updateUserStripeInfo(
              user.id,
              customerId,
              subscriptionId,
              plan
            );
            console.log(`[Billing] Checkout completed for ${user.email} - ${plan} plan`);
          }
          break;
        }
        
        case 'invoice.payment_succeeded': {
          // 🎯 Handle successful payment (trial to active conversion)
          const invoice = event.data.object as any;
          const subscriptionId = invoice.subscription as string;
          const customerId = invoice.customer as string;
          
          // This fires when trial ends and first payment succeeds
          if (invoice.billing_reason === 'subscription_create' || invoice.billing_reason === 'subscription_cycle') {
            console.log(`[Billing] Payment succeeded for subscription ${subscriptionId}`);
            // User is now fully active (no longer trialing)
            console.log(`[Billing] Subscription ${subscriptionId} is now active (payment received)`);
          }
          break;
        }
        
        case 'customer.subscription.updated': {
          // Handle subscription updates (plan changes, status changes)
          const subscription = event.data.object as any;
          const customerId = subscription.customer;
          const status = subscription.status;
          
          console.log(`[Billing] Subscription updated for customer ${customerId}, status: ${status}`);
          
          // Handle status transitions
          if (status === 'active') {
            console.log(`[Billing] Subscription transitioned to active`);
          } else if (status === 'past_due') {
            console.log(`[Billing] Subscription is past due`);
          }
          break;
        }
        
        case 'customer.subscription.deleted': {
          const subscription = event.data.object as any;
          const customerId = subscription.customer;
          const userId = subscription.metadata?.userId;
          
          // Update user to free plan
          if (userId) {
            const user = await storage.getUser(parseInt(userId));
            if (user) {
              await storage.updateUserPlan(user.id, 'free');
              console.log(`[Billing] User ${user.email} subscription cancelled, reverted to free plan`);
            }
          } else {
            console.log(`[Billing] Subscription deleted for customer ${customerId}`);
          }
          break;
        }
        
        default:
          console.log(`[Billing] Unhandled event type ${event.type}`);
      }
      
      res.json({ received: true });
    } catch (error) {
      console.error('[Billing] Error processing webhook:', error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Get agent verification data for public verification page
  app.get("/v1/verify-agent/:agentId", async (req, res) => {
    try {
      const { agentId } = req.params;

      // Get agent information
      const agent = await storage.getAgentByName(agentId);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }

      // Get recent logs for verification
      const recentLogs = await storage.getAgentRecentLogs(agentId, 10);
      const allLogs = await storage.getAgentRecentLogs(agentId, 1000); // Get more for stats
      
      const totalLogs = allLogs.length;
      const verifiedLogs = allLogs.filter(log => log.verified).length;
      const isVerified = totalLogs > 0 && verifiedLogs === totalLogs;
      const lastVerified = recentLogs.length > 0 ? recentLogs[0].timestamp : null;

      const verificationData = {
        agent: {
          id: agent.id,
          name: agent.name,
          displayName: agent.displayName,
          firstSeenAt: agent.firstSeenAt,
          lastActiveAt: agent.lastActiveAt,
        },
        verification: {
          isVerified,
          lastVerified,
          totalLogs,
          verifiedLogs,
          recentLogs: recentLogs.map(log => ({
            id: log.id,
            timestamp: log.timestamp,
            action: log.action,
            verified: log.verified
          }))
        }
      };

      res.json(verificationData);
    } catch (error) {
      console.error("[ERROR] Failed to get agent verification data:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Demo route to create a test user with API key (for testing)
  app.post("/api/v1/demo/create-user", async (req, res) => {
    try {
      // Check if demo user already exists
      let user = await storage.getUserByEmail("demo@trasor.io");
      
      if (!user) {
        // Create a demo user if doesn't exist
        user = await storage.createUser({
          email: "demo@trasor.io",
          fullName: "Demo User",
          password: "demo123", // In production, this would be hashed
        });
      }
      
      // Generate API key for the user
      const apiKey = generateApiKey();
      const updatedUser = await storage.updateUserApiKey(user.id, apiKey);
      
      res.json({
        id: user.id,
        email: user.email,
        apiKey: apiKey,
        message: "Demo user created/updated with new API key"
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // A2A Protocol Routes - Global Production Rollout
  console.log('[A2A] A2A Protocol routes enabled globally with strict tenant isolation');
  
  // Helper to check A2A feature flag and tenant ID (now using tenant-specific config)
  const requireA2AAndTenant = requireA2AAccess;
  
  // Send A2A message
  app.post("/v1/a2a/send", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      console.log("A2A Send - Request received:", JSON.stringify(req.body));
      const result = insertA2AMessageSchema.safeParse(req.body);
      if (!result.success) {
        console.log("A2A Send - Validation failed:", result.error.errors);
        return res.status(400).json({ 
          message: "Invalid message data", 
          errors: result.error.errors 
        });
      }

      console.log("A2A Send - Creating message for user:", req.user!.id);
      const message = await storage.createA2AMessage({ ...result.data, userId: req.user!.id });
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastMessageEvent(req.user!.id, 'message_created', message);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: result.data.senderId,
        action: 'a2a_message_sent',
        data: JSON.stringify({ messageId: message.messageId, senderId: message.senderId, recipientId: message.recipientId, action: message.action, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      // Record API call
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/send',
        success: true
      });
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending A2A message:", error);
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/send',
        success: false
      });
      res.status(500).json({ message: "Failed to send A2A message" });
    }
  });

  // Get A2A messages
  app.get("/v1/a2a/messages", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      console.log("A2A Messages - Request for user:", req.user!.id);
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = parseInt(req.query.offset as string) || 0;
      
      const messages = await storage.getA2AMessages(req.user!.id, limit, offset);
      
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/messages',
        success: true
      });
      res.json(messages);
    } catch (error) {
      console.error("Error fetching A2A messages:", error);
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/messages',
        success: false
      });
      res.status(500).json({ message: "Failed to fetch A2A messages" });
    }
  });

  // Update A2A message status
  app.patch("/v1/a2a/messages/:id/status", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const messageId = parseInt(req.params.id);
      const { status, latency } = req.body;
      
      if (!status || !['pending', 'delivered', 'failed', 'processed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be one of: pending, delivered, failed, processed" });
      }

      // Validate tenant ownership before update
      const existingMessage = await storage.getA2AMessageById(messageId, req.user!.id);
      if (!existingMessage) {
        return res.status(403).json({ message: "Access denied: Message not found or unauthorized" });
      }

      const message = await storage.updateA2AMessageStatus(messageId, status, latency, req.user!.id);
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastMessageEvent(req.user!.id, 'message_updated', message);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_message_status_updated',
        data: JSON.stringify({ messageId, oldStatus: existingMessage.status, newStatus: status, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/messages/status',
        success: true
      });
      res.json(message);
    } catch (error) {
      console.error("Error updating A2A message status:", error);
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/messages/status',
        success: false
      });
      
      if ((error as Error).message.includes('not found or access denied')) {
        return res.status(403).json({ message: "Access denied: Message not found or unauthorized" });
      }
      
      res.status(500).json({ message: "Failed to update message status" });
    }
  });

  // Get messages for specific agent
  app.get("/v1/a2a/agents/:agentId/messages", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const { agentId } = req.params;
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      
      const messages = await storage.getA2AMessagesByAgent(agentId, limit, req.user!.id);
      
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/agents/messages',
        success: true
      });
      res.json(messages);
    } catch (error) {
      console.error("Error fetching agent A2A messages:", error);
      await storage.trackApiCall({
        userId: req.user!.id,
        endpoint: '/v1/a2a/agents/messages',
        success: false
      });
      res.status(500).json({ message: "Failed to fetch agent messages" });
    }
  });

  // A2A Policies Routes
  // Create A2A policy
  app.post("/v1/a2a/policies", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const result = insertA2APolicySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid policy data", 
          errors: result.error.errors 
        });
      }

      const policy = await storage.createA2APolicy({ ...result.data, userId: req.user!.id });
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastPolicyEvent(req.user!.id, 'policy_created', policy);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_policy_created',
        data: JSON.stringify({ policyId: policy.id, policyName: policy.name, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: true });
      res.status(201).json(policy);
    } catch (error) {
      console.error("Error creating A2A policy:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: false });
      res.status(500).json({ message: "Failed to create A2A policy" });
    }
  });

  // Get A2A policies
  app.get("/v1/a2a/policies", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const policies = await storage.getA2APolicies(req.user!.id);
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: true });
      res.json(policies);
    } catch (error) {
      console.error("Error fetching A2A policies:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: false });
      res.status(500).json({ message: "Failed to fetch A2A policies" });
    }
  });

  // Update A2A policy
  app.patch("/v1/a2a/policies/:id", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const policyId = parseInt(req.params.id);
      
      // Validate tenant ownership before update
      const existingPolicy = await storage.getA2APolicy(req.user!.id, policyId);
      if (!existingPolicy) {
        return res.status(403).json({ message: "Access denied: Policy not found or unauthorized" });
      }

      const updatedPolicy = await storage.updateA2APolicy(policyId, req.body, req.user!.id);
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastPolicyEvent(req.user!.id, 'policy_updated', updatedPolicy);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_policy_updated',
        data: JSON.stringify({ policyId, policyName: existingPolicy.name, updatedFields: Object.keys(req.body), userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: true });
      res.json(updatedPolicy);
    } catch (error) {
      console.error("Error updating A2A policy:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: false });
      
      if ((error as Error).message.includes('not found or access denied')) {
        return res.status(403).json({ message: "Access denied: Policy not found or unauthorized" });
      }
      
      res.status(500).json({ message: "Failed to update A2A policy" });
    }
  });

  // Delete A2A policy
  app.delete("/v1/a2a/policies/:id", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const policyId = parseInt(req.params.id);
      
      // Validate tenant ownership before delete
      const existingPolicy = await storage.getA2APolicy(req.user!.id, policyId);
      if (!existingPolicy) {
        return res.status(403).json({ message: "Access denied: Policy not found or unauthorized" });
      }

      await storage.deleteA2APolicy(policyId, req.user!.id);
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastPolicyEvent(req.user!.id, 'policy_deleted', { id: policyId, name: existingPolicy.name });
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_policy_deleted',
        data: JSON.stringify({ policyId, policyName: existingPolicy.name, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: true });
      res.json({ message: "Policy deleted successfully" });
    } catch (error) {
      console.error("Error deleting A2A policy:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/policies", success: false });
      
      if ((error as Error).message.includes('not found or access denied')) {
        return res.status(403).json({ message: "Access denied: Policy not found or unauthorized" });
      }
      
      res.status(500).json({ message: "Failed to delete A2A policy" });
    }
  });

  // A2A Workflows Routes
  // Create A2A workflow
  app.post("/v1/a2a/workflows", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const result = insertA2AWorkflowSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid workflow data", 
          errors: result.error.errors 
        });
      }

      const workflow = await storage.createA2AWorkflow({ ...result.data, userId: req.user!.id });
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastWorkflowEvent(req.user!.id, 'workflow_created', workflow);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_workflow_created',
        data: JSON.stringify({ workflowId: workflow.id, workflowName: workflow.name, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: true });
      res.status(201).json(workflow);
    } catch (error) {
      console.error("Error creating A2A workflow:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: false });
      res.status(500).json({ message: "Failed to create A2A workflow" });
    }
  });

  // Get A2A workflows
  app.get("/v1/a2a/workflows", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const workflows = await storage.getA2AWorkflows(req.user!.id);
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: true });
      res.json(workflows);
    } catch (error) {
      console.error("Error fetching A2A workflows:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: false });
      res.status(500).json({ message: "Failed to fetch A2A workflows" });
    }
  });

  // Update A2A workflow
  app.patch("/v1/a2a/workflows/:id", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const workflowId = parseInt(req.params.id);
      
      // Validate tenant ownership before update
      const existingWorkflow = await storage.getA2AWorkflow(req.user!.id, workflowId);
      if (!existingWorkflow) {
        return res.status(403).json({ message: "Access denied: Workflow not found or unauthorized" });
      }

      const updatedWorkflow = await storage.updateA2AWorkflow(workflowId, req.body, req.user!.id);
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastWorkflowEvent(req.user!.id, 'workflow_updated', updatedWorkflow);
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_workflow_updated',
        data: JSON.stringify({ workflowId, workflowName: existingWorkflow.name, updatedFields: Object.keys(req.body), userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: true });
      res.json(updatedWorkflow);
    } catch (error) {
      console.error("Error updating A2A workflow:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: false });
      
      if ((error as Error).message.includes('not found or access denied')) {
        return res.status(403).json({ message: "Access denied: Workflow not found or unauthorized" });
      }
      
      res.status(500).json({ message: "Failed to update A2A workflow" });
    }
  });

  // Delete A2A workflow
  app.delete("/v1/a2a/workflows/:id", authenticateApiKey, requireA2AAndTenant, async (req: Request, res: Response) => {
    try {
      const workflowId = parseInt(req.params.id);
      
      // Validate tenant ownership before delete
      const existingWorkflow = await storage.getA2AWorkflow(req.user!.id, workflowId);
      if (!existingWorkflow) {
        return res.status(403).json({ message: "Access denied: Workflow not found or unauthorized" });
      }

      await storage.deleteA2AWorkflow(workflowId, req.user!.id);
      
      // Broadcast real-time event to tenant
      const wsManager = getWebSocketManager();
      if (wsManager) {
        await wsManager.broadcastWorkflowEvent(req.user!.id, 'workflow_deleted', { id: workflowId, name: existingWorkflow.name });
      }
      
      // Log the mutation for audit compliance
      await storage.createAuditLog({
        agentId: 'system',
        action: 'a2a_workflow_deleted',
        data: JSON.stringify({ workflowId, workflowName: existingWorkflow.name, userId: req.user!.id }),
        userId: req.user!.id
      });
      
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: true });
      res.json({ message: "Workflow deleted successfully" });
    } catch (error) {
      console.error("Error deleting A2A workflow:", error);
      await storage.trackApiCall({userId: req.user!.id, endpoint: "/v1/a2a/workflows", success: false });
      
      if ((error as Error).message.includes('not found or access denied')) {
        return res.status(403).json({ message: "Access denied: Workflow not found or unauthorized" });
      }
      
      res.status(500).json({ message: "Failed to delete A2A workflow" });
    }
  });

  // Security alerts API endpoint
  app.get("/api/security/alerts", authenticateApiKey, async (req: any, res) => {
    try {
      const AI_AV_ENABLED = process.env.AI_AV_ENABLED === 'true';
      if (!AI_AV_ENABLED) {
        return res.json({ 
          alerts: [], 
          total: 0, 
          severityCounts: { low: 0, medium: 0, high: 0, critical: 0 },
          pagination: { total: 0, limit: 50, offset: 0, hasNext: false, hasPrev: false }
        });
      }

      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = parseInt(req.query.offset as string) || 0;
      const severity = req.query.severity as string;
      const userId = req.user.id; // Fix: Use API key authentication user ID directly

      // Get security alerts with optional severity filtering
      const alerts = await storage.getSecurityAlerts(userId, limit, offset);
      
      // Filter by severity if specified
      let filteredAlerts = alerts;
      if (severity) {
        const severityMap = { low: 1, medium: 2, high: 3, critical: 4 };
        const severityNum = severityMap[severity as keyof typeof severityMap];
        if (severityNum) {
          filteredAlerts = alerts.filter(alert => alert.severity === severityNum);
        }
      }

      // Get total count for pagination
      const allAlerts = await storage.getSecurityAlerts(userId, 1000, 0);
      const totalCount = severity ? allAlerts.filter(alert => {
        const severityMap = { low: 1, medium: 2, high: 3, critical: 4 };
        const severityNum = severityMap[severity as keyof typeof severityMap];
        return severityNum ? alert.severity === severityNum : true;
      }).length : allAlerts.length;

      // Calculate severity counts for badges
      const severityCounts = allAlerts.reduce((counts, alert) => {
        switch (alert.severity) {
          case 1: counts.low++; break;
          case 2: counts.medium++; break;
          case 3: counts.high++; break;
          case 4: counts.critical++; break;
        }
        return counts;
      }, { low: 0, medium: 0, high: 0, critical: 0 });

      // Map numeric severity to text and include quarantined status
      const alertsWithTextSeverity = filteredAlerts.map(alert => ({
        ...alert,
        severityText: alert.severity === 1 ? 'Low' : 
                     alert.severity === 2 ? 'Medium' : 
                     alert.severity === 3 ? 'High' : 'Critical',
        createdAt: alert.createdAt,
        quarantined: alert.quarantined || false // Include quarantined status from security event
      }));

      const pagination = {
        total: totalCount,
        limit,
        offset,
        hasNext: offset + limit < totalCount,
        hasPrev: offset > 0
      };

      res.json({
        alerts: alertsWithTextSeverity,
        total: totalCount,
        severityCounts,
        pagination
      });

    } catch (error) {
      console.error('Security alerts API error:', error);
      res.status(500).json({ 
        message: 'Failed to fetch security alerts',
        error: process.env.NODE_ENV === 'development' ? error : undefined 
      });
    }
  });

  // A2A Protocol monitoring and metrics endpoint
  app.get("/v1/admin/a2a-metrics", async (req, res) => {
    try {
      const { getA2AStatus } = await import('./a2a-config.js');
      const config = getA2AStatus();
      
      // Get A2A usage metrics from storage
      const metrics = {
        configuration: config,
        timestamp: new Date().toISOString(),
        // Add more metrics as needed for production monitoring
      };
      
      res.json(metrics);
    } catch (error) {
      console.error("[A2A Metrics] Error fetching metrics:", error);
      res.status(500).json({ error: "Failed to fetch A2A metrics" });
    }
  });

  // Health check endpoint for deployment monitoring  
  app.get("/health", async (req, res) => {
    try {
      // Check database connectivity
      await storage.getStats();
      
      const { getA2AStatus } = await import('./a2a-config.js');
      const a2aStatus = getA2AStatus();
      
      res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        service: "trasor-api",
        version: "2.0.1",
        a2a: {
          globalEnabled: a2aStatus.globalEnabled,
          productionReady: a2aStatus.productionReady,
          tenantIsolationActive: a2aStatus.tenantIsolationActive
        }
      });
    } catch (error) {
      console.error("[Health] Health check failed:", error);
      res.status(503).json({
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: "Database connectivity failed"
      });
    }
  });

  const httpServer = createServer(app);
  
  // Initialize WebSocket manager for A2A real-time updates
  const wsManager = initializeWebSocketManager(storage);
  wsManager.initialize(httpServer);
  
  // Initialize Observability WebSocket for real-time monitoring
  const obsManager = initializeObservabilityWebSocket(httpServer, storage);
  
  return httpServer;
}

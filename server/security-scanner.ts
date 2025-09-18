import { scanText, signatureVersion } from '../client/src/security/signatures/scanner';
import { ThreatFinding } from '../client/src/security/types';
import { InsertSecurityEvent, InsertSecurityAlert, AuditLog } from '../shared/schema';

// AI Antivirus configuration
const AI_AV_ENABLED = process.env.AI_AV_ENABLED === 'true';
const AI_AV_QUARANTINE = process.env.AI_AV_QUARANTINE === 'true';
const AI_AV_SIG_VERSION = signatureVersion !== 'unknown' && signatureVersion !== 'legacy' 
  ? signatureVersion 
  : process.env.AI_AV_SIG_VERSION || '2025.09.0';
const ALERTS_SLACK_WEBHOOK = process.env.ALERTS_SLACK_WEBHOOK;

console.log(`[AI AV] Configuration - Enabled: ${AI_AV_ENABLED}, Quarantine: ${AI_AV_QUARANTINE}, Version: ${AI_AV_SIG_VERSION}`);

/**
 * Map severity string to numeric values for database storage
 */
export function mapSeverityToNumeric(severity: string): number {
  switch (severity.toLowerCase()) {
    case 'low': return 1;
    case 'medium': return 2;
    case 'high': return 3;
    case 'critical': return 4;
    default: return 2; // Default to medium
  }
}

/**
 * Send alert to Slack webhook if configured (non-blocking)
 */
async function sendSlackAlert(finding: ThreatFinding, agentId: string): Promise<void> {
  if (!ALERTS_SLACK_WEBHOOK) return;
  
  try {
    const payload = {
      text: `🚨 Security Alert - ${finding.title}`,
      attachments: [{
        color: finding.severity === 'high' || finding.severity === 'critical' ? 'danger' : 'warning',
        fields: [
          { title: 'Agent ID', value: agentId, short: true },
          { title: 'Severity', value: finding.severity.toUpperCase(), short: true },
          { title: 'Type', value: finding.type, short: true },
          { title: 'Rule', value: finding.ruleId, short: true },
          { title: 'Evidence', value: finding.evidence?.snippet || 'N/A', short: false }
        ],
        footer: 'Trasor AI Antivirus',
        ts: Math.floor(Date.now() / 1000)
      }]
    };
    
    const response = await fetch(ALERTS_SLACK_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      console.warn(`[AI AV] Slack notification failed: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    console.warn(`[AI AV] Slack notification error:`, error);
  }
}

/**
 * Determine if a finding should be quarantined based on severity and configuration
 */
export function shouldQuarantineFinding(finding: ThreatFinding): boolean {
  if (!AI_AV_QUARANTINE) {
    return false;
  }
  
  const severity = finding.severity.toLowerCase();
  return severity === 'high' || severity === 'critical';
}

/**
 * Create security alert from finding
 */
export function createSecurityAlertFromFinding(finding: ThreatFinding, securityEventId: number, agentId: string, userId: number): InsertSecurityAlert {
  return {
    title: finding.title,
    severity: mapSeverityToNumeric(finding.severity),
    findingId: securityEventId,
    agentId,
    status: 'open',
    userId
  };
}

/**
 * Extract textual content from audit log data for scanning
 */
function extractTextsFromAuditLog(auditLog: AuditLog): string[] {
  const texts: string[] = [];
  
  // Add action as scannable text
  if (auditLog.action) {
    texts.push(auditLog.action);
  }
  
  // Parse and extract from data field
  if (auditLog.data) {
    try {
      const data = JSON.parse(auditLog.data);
      
      // Extract common fields that might contain prompts/text
      if (data.prompt && typeof data.prompt === 'string') {
        texts.push(data.prompt);
      }
      
      if (data.response && typeof data.response === 'string') {
        texts.push(data.response);
      }
      
      if (data.tool_input && typeof data.tool_input === 'string') {
        texts.push(data.tool_input);
      }
      
      if (data.message && typeof data.message === 'string') {
        texts.push(data.message);
      }
      
      if (data.input && typeof data.input === 'string') {
        texts.push(data.input);
      }
      
      if (data.output && typeof data.output === 'string') {
        texts.push(data.output);
      }
      
      // If data is just a string itself
      if (typeof data === 'string') {
        texts.push(data);
      }
    } catch (e) {
      // If data field is not JSON, treat as string
      if (typeof auditLog.data === 'string') {
        texts.push(auditLog.data);
      }
    }
  }
  
  return texts.filter(text => text && text.trim().length > 0);
}

/**
 * Scan audit log for security threats and return security events to create
 */
export async function scanAuditLog(auditLog: AuditLog): Promise<InsertSecurityEvent[]> {
  // Feature flag check - return empty array if disabled
  if (!AI_AV_ENABLED) {
    return [];
  }
  
  const securityEvents: InsertSecurityEvent[] = [];
  const texts = extractTextsFromAuditLog(auditLog);
  
  // Scan each text extract
  for (const text of texts) {
    try {
      const findings = scanText(text);
      
      // Create security event for each finding
      for (const finding of findings) {
        const isQuarantined = shouldQuarantineFinding(finding);
        
        const securityEvent: InsertSecurityEvent = {
          finding: JSON.stringify(finding),
          agentId: auditLog.agentId,
          auditId: auditLog.id,
          sigVersion: AI_AV_SIG_VERSION,
          userId: auditLog.userId,
          quarantined: isQuarantined,
        };
        
        if (isQuarantined) {
          console.log(`[AI AV] Quarantined finding: ${auditLog.agentId} - ${finding.type} (severity: ${finding.severity})`);
        }
        
        securityEvents.push(securityEvent);
      }
    } catch (error) {
      console.error('[AI AV] Error scanning text:', error);
      // Don't throw - this is logging only, shouldn't block the original flow
    }
  }
  
  return securityEvents;
}

/**
 * Full security pipeline: scan audit log, create events & alerts, send notifications
 * Returns array of created security events for logging
 */
export async function processAuditLogSecurity(auditLog: AuditLog, storage: any): Promise<any[]> {
  // Feature flag check - return empty array if disabled
  if (!AI_AV_ENABLED) {
    return [];
  }
  
  const createdEvents: any[] = [];
  const texts = extractTextsFromAuditLog(auditLog);
  
  // Scan each text extract
  for (const text of texts) {
    try {
      const findings = scanText(text);
      
      // Process each finding
      for (const finding of findings) {
        const isQuarantined = shouldQuarantineFinding(finding);
        
        // Create security event
        const securityEventData: InsertSecurityEvent = {
          finding: JSON.stringify(finding),
          agentId: auditLog.agentId,
          auditId: auditLog.id,
          sigVersion: AI_AV_SIG_VERSION,
          userId: auditLog.userId,
          quarantined: isQuarantined,
        };
        
        const securityEvent = await storage.createSecurityEvent(securityEventData);
        createdEvents.push(securityEvent);
        
        // Create security alert
        const alertData = createSecurityAlertFromFinding(finding, securityEvent.id, auditLog.agentId, auditLog.userId);
        const alert = await storage.createSecurityAlert(alertData);
        
        // Send Slack notification (non-blocking) - skip if quarantined
        if (isQuarantined) {
          console.log(`[AI AV] Skipping webhook for quarantined finding: ${auditLog.agentId} - ${finding.type} (severity: ${finding.severity})`);
        } else {
          sendSlackAlert(finding, auditLog.agentId).catch(error => {
            console.warn('[AI AV] Slack notification failed:', error);
          });
        }
        
        console.log(`[AI AV] Alert created: ${auditLog.agentId} - ${finding.type} (severity: ${finding.severity}) ${isQuarantined ? '[QUARANTINED]' : ''}`);
      }
    } catch (error) {
      console.error('[AI AV] Error processing security findings:', error);
      // Don't throw - this is logging only, shouldn't block the original flow
    }
  }
  
  return createdEvents;
}

/**
 * Check if AI Antivirus is enabled
 */
export function isAIAntivirusEnabled(): boolean {
  return AI_AV_ENABLED;
}

/**
 * Get current signature version
 */
export function getSignatureVersion(): string {
  return AI_AV_SIG_VERSION;
}
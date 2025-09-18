import WebSocket, { WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';
import { parse } from 'url';
import { IStorage } from './storage';
import { PromptInjectionDetector } from './prompt-injection-detector';
import type { AuditLog } from '@shared/schema';

interface ObservabilityWebSocket extends WebSocket {
  userId?: number;
  apiKey?: string;
  authenticated?: boolean;
  lastPing?: number;
}

interface LiveActivity {
  id: string;
  timestamp: string;
  agentId: string;
  action: string;
  status: string;
  risk: 'low' | 'medium' | 'high';
  data?: any;
}

interface AgentMetrics {
  agentId: string;
  requestsPerMinute: number;
  avgResponseTime: number;
  errorRate: number;
  lastActive: string;
  status: 'active' | 'idle' | 'error';
  behaviorScore: number;
}

interface SecurityAlert {
  id: string;
  timestamp: string;
  type: 'prompt_injection' | 'anomaly' | 'rate_limit' | 'access_violation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  agentId: string;
  message: string;
  details?: any;
  resolved: boolean;
}

export class ObservabilityWebSocketManager {
  private wss: WebSocketServer | null = null;
  private storage: IStorage;
  private clients: Map<number, Set<ObservabilityWebSocket>> = new Map();
  private promptDetector: PromptInjectionDetector;
  private agentMetrics: Map<string, AgentMetrics> = new Map();
  private securityAlerts: SecurityAlert[] = [];
  private activityBuffer: LiveActivity[] = [];

  constructor(storage: IStorage) {
    this.storage = storage;
    this.promptDetector = new PromptInjectionDetector();
  }

  initialize(server: any) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws/observability',
      clientTracking: true
    });

    this.wss.on('connection', this.handleConnection.bind(this));
    
    // Start metrics calculation interval
    setInterval(() => {
      this.calculateMetrics();
    }, 5000); // Update metrics every 5 seconds
    
    // Cleanup disconnected clients
    setInterval(() => {
      this.cleanupDisconnectedClients();
    }, 30000);

    console.log('[Observability WebSocket] Server initialized on /ws/observability');
  }

  private async handleConnection(ws: ObservabilityWebSocket, request: IncomingMessage) {
    console.log('[Observability WebSocket] New connection attempt');
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth') {
          // Authenticate with API key
          const apiKey = message.apiKey;
          if (!apiKey || !this.isValidApiKey(apiKey)) {
            ws.close(1008, 'Invalid authentication');
            return;
          }
          
          const user = await this.storage.getUserByApiKey(apiKey);
          if (!user) {
            ws.close(1008, 'Invalid API key');
            return;
          }
          
          ws.userId = user.id;
          ws.apiKey = apiKey;
          ws.authenticated = true;
          ws.lastPing = Date.now();
          
          // Add to clients
          if (!this.clients.has(user.id)) {
            this.clients.set(user.id, new Set());
          }
          this.clients.get(user.id)!.add(ws);
          
          console.log(`[Observability WebSocket] Client authenticated for user ${user.id}`);
          
          // Send initial data
          this.sendInitialData(ws, user.id);
        }
      } catch (error) {
        console.error('[Observability WebSocket] Message handling error:', error);
      }
    });

    ws.on('close', () => {
      if (ws.userId && this.clients.has(ws.userId)) {
        this.clients.get(ws.userId)!.delete(ws);
        if (this.clients.get(ws.userId)!.size === 0) {
          this.clients.delete(ws.userId);
        }
      }
    });

    ws.on('error', (error) => {
      console.error('[Observability WebSocket] Connection error:', error);
    });

    // Send ping to keep connection alive
    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      } else {
        clearInterval(pingInterval);
      }
    }, 30000);
  }

  private isValidApiKey(apiKey: string): boolean {
    const apiKeyRegex = /^trasor_live_[a-f0-9]{64}$/;
    return apiKeyRegex.test(apiKey);
  }

  private async sendInitialData(ws: ObservabilityWebSocket, userId: number) {
    // Send current metrics
    const metrics = Array.from(this.agentMetrics.values()).filter(m => 
      m.agentId.startsWith(`user-${userId}`) || true // For demo, show all
    );
    
    this.sendToClient(ws, {
      type: 'metrics',
      payload: metrics
    });
    
    // Send recent alerts
    const recentAlerts = this.securityAlerts.slice(-20);
    for (const alert of recentAlerts) {
      this.sendToClient(ws, {
        type: 'alert',
        payload: alert
      });
    }
    
    // Send recent activity
    const recentActivity = this.activityBuffer.slice(-50);
    for (const activity of recentActivity) {
      this.sendToClient(ws, {
        type: 'activity',
        payload: activity
      });
    }
  }

  private sendToClient(ws: ObservabilityWebSocket, data: any) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (error) {
        console.error('[Observability WebSocket] Failed to send to client:', error);
      }
    }
  }

  private broadcastToUser(userId: number, data: any) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      for (const client of Array.from(userClients)) {
        this.sendToClient(client, data);
      }
    }
  }

  private broadcastToAll(data: any) {
    for (const [userId, userClients] of Array.from(this.clients)) {
      for (const client of Array.from(userClients)) {
        this.sendToClient(client, data);
      }
    }
  }

  // Called when a new audit log is created
  public async processAuditLog(log: AuditLog, userId: number) {
    // Run prompt injection detection
    const detectionResult = this.promptDetector.analyzeLog(log);
    
    // Create live activity
    const activity: LiveActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: typeof log.timestamp === 'string' ? log.timestamp : log.timestamp.toISOString(),
      agentId: log.agentId,
      action: log.action,
      status: log.status || 'unknown',
      risk: detectionResult.detected ? 
        (detectionResult.severity === 'critical' || detectionResult.severity === 'high' ? 'high' :
         detectionResult.severity === 'medium' ? 'medium' : 'low') : 'low',
      data: log.data
    };
    
    // Add to buffer
    this.activityBuffer.push(activity);
    if (this.activityBuffer.length > 1000) {
      this.activityBuffer = this.activityBuffer.slice(-500);
    }
    
    // Broadcast activity
    this.broadcastToUser(userId, {
      type: 'activity',
      payload: activity
    });
    
    // If injection detected, create alert
    if (detectionResult.detected) {
      const alert: SecurityAlert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        type: 'prompt_injection',
        severity: detectionResult.severity || 'medium',
        agentId: log.agentId,
        message: detectionResult.message || 'Potential prompt injection detected',
        details: {
          logId: log.id,
          confidence: detectionResult.confidence,
          type: detectionResult.type
        },
        resolved: false
      };
      
      this.securityAlerts.push(alert);
      if (this.securityAlerts.length > 1000) {
        this.securityAlerts = this.securityAlerts.slice(-500);
      }
      
      // Broadcast alert
      this.broadcastToUser(userId, {
        type: 'alert',
        payload: alert
      });
    }
    
    // Update agent metrics
    this.updateAgentMetrics(log.agentId, log);
  }

  private updateAgentMetrics(agentId: string, log: AuditLog) {
    const now = new Date();
    let metrics = this.agentMetrics.get(agentId);
    
    if (!metrics) {
      metrics = {
        agentId,
        requestsPerMinute: 0,
        avgResponseTime: 100 + Math.random() * 200, // Simulated for demo
        errorRate: 0,
        lastActive: now.toISOString(),
        status: 'active',
        behaviorScore: 100
      };
      this.agentMetrics.set(agentId, metrics);
    }
    
    // Update metrics
    metrics.lastActive = now.toISOString();
    metrics.status = 'active';
    
    // Update error rate based on status
    if (log.status === 'failure') {
      metrics.errorRate = Math.min(100, metrics.errorRate + 1);
    } else {
      metrics.errorRate = Math.max(0, metrics.errorRate - 0.1);
    }
    
    // Update behavior score based on detection
    const detectionResult = this.promptDetector.analyzeLog(log);
    if (detectionResult.detected) {
      metrics.behaviorScore = Math.max(0, metrics.behaviorScore - (detectionResult.confidence / 5));
    } else {
      metrics.behaviorScore = Math.min(100, metrics.behaviorScore + 0.5);
    }
    
    // Broadcast updated metrics
    this.broadcastToAll({
      type: 'metrics',
      payload: [metrics]
    });
  }

  private calculateMetrics() {
    // Update status of idle agents
    const now = new Date();
    for (const [agentId, metrics] of Array.from(this.agentMetrics)) {
      const lastActiveTime = new Date(metrics.lastActive).getTime();
      const timeSinceActive = now.getTime() - lastActiveTime;
      
      if (timeSinceActive > 60000) { // 1 minute
        metrics.status = 'idle';
      }
      if (timeSinceActive > 300000) { // 5 minutes
        metrics.status = 'error';
      }
      
      // Calculate requests per minute (simplified)
      metrics.requestsPerMinute = Math.max(0, metrics.requestsPerMinute * 0.9); // Decay rate
    }
    
    // Broadcast metrics update
    const allMetrics = Array.from(this.agentMetrics.values());
    this.broadcastToAll({
      type: 'metrics',
      payload: allMetrics
    });
  }

  private cleanupDisconnectedClients() {
    let cleanedCount = 0;
    
    for (const [userId, userClients] of Array.from(this.clients)) {
      const toRemove: ObservabilityWebSocket[] = [];
      
      for (const client of Array.from(userClients)) {
        if (client.readyState !== WebSocket.OPEN) {
          toRemove.push(client);
        }
      }
      
      for (const client of toRemove) {
        userClients.delete(client);
        cleanedCount++;
      }
      
      if (userClients.size === 0) {
        this.clients.delete(userId);
      }
    }
    
    if (cleanedCount > 0) {
      console.log(`[Observability WebSocket] Cleaned up ${cleanedCount} disconnected clients`);
    }
  }
}

// Singleton instance
let observabilityManager: ObservabilityWebSocketManager | null = null;

export function initializeObservabilityWebSocket(server: any, storage: IStorage) {
  if (!observabilityManager) {
    observabilityManager = new ObservabilityWebSocketManager(storage);
    observabilityManager.initialize(server);
  }
  return observabilityManager;
}

export function getObservabilityManager(): ObservabilityWebSocketManager | null {
  return observabilityManager;
}
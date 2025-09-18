import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { parse } from 'url';
import type { IStorage } from './storage.js';
import { isA2AEnabledForTenant } from './a2a-config.js';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: number;
  tenantId?: number;
  authenticated?: boolean;
  lastPing?: number;
}

interface TenantChannel {
  tenantId: number;
  clients: Set<AuthenticatedWebSocket>;
}

interface A2AEvent {
  type: 'message_created' | 'message_updated' | 'policy_created' | 'policy_updated' | 'policy_deleted' | 'workflow_created' | 'workflow_updated' | 'workflow_deleted' | 'connection_established' | 'pong' | 'subscription_confirmed';
  tenantId: number;
  data: any;
  timestamp: string;
  signature?: string;
  metadata?: any;
}

export class A2AWebSocketManager {
  private wss: WebSocketServer | null = null;
  private tenantChannels: Map<number, TenantChannel> = new Map();
  private storage: IStorage;
  private isA2AEnabled: boolean;

  constructor(storage: IStorage) {
    this.storage = storage;
    // A2A WebSocket is enabled if at least one tenant has access
    this.isA2AEnabled = process.env.ENABLE_A2A_GLOBAL === 'true' || 
                       (process.env.ENABLE_A2A_TENANTS && process.env.ENABLE_A2A_TENANTS.length > 0) ||
                       process.env.NODE_ENV === 'development';
  }

  initialize(server: any) {
    if (!this.isA2AEnabled) {
      console.log('[A2A WebSocket] A2A Protocol disabled - WebSocket server not initialized');
      return;
    }

    // API Key-based WebSocket for programmatic access
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws/a2a',
      clientTracking: true
    });

    this.wss.on('connection', this.handleConnection.bind(this));

    // Session-based WebSocket for dashboard access
    const sessionWss = new WebSocketServer({ 
      server,
      path: '/ws/a2a-session',
      clientTracking: true
    });

    sessionWss.on('connection', this.handleSessionConnection.bind(this));
    
    // Cleanup disconnected clients every 30 seconds
    setInterval(() => {
      this.cleanupDisconnectedClients();
    }, 30000);

    console.log('[A2A WebSocket] WebSocket server initialized on /ws/a2a and /ws/a2a-session');
  }

  private async handleConnection(ws: AuthenticatedWebSocket, request: IncomingMessage) {
    const startTime = Date.now();
    
    try {
      // Parse connection URL for authentication
      const url = parse(request.url || '', true);
      const apiKey = url.query.apiKey as string;
      
      if (!apiKey) {
        console.log('[A2A WebSocket] Connection rejected - missing API key');
        ws.close(1008, 'Authentication required');
        return;
      }

      // Validate API key format with strict regex
      const apiKeyRegex = /^trasor_live_[a-f0-9]{64}$/;
      if (!apiKeyRegex.test(apiKey)) {
        console.log(`[A2A WebSocket] Connection rejected - invalid API key format: ${apiKey.substring(0, 20)}...`);
        ws.close(1008, 'Invalid API key format');
        return;
      }

      // Authenticate user
      const user = await this.storage.getUserByApiKey(apiKey);
      if (!user) {
        console.log('[A2A WebSocket] Connection rejected - invalid API key');
        ws.close(1008, 'Invalid authentication');
        return;
      }

      // Check if A2A is enabled for this tenant
      if (!isA2AEnabledForTenant(user.id)) {
        console.log(`[A2A WebSocket] Connection rejected - A2A not enabled for tenant ${user.id}`);
        ws.close(1008, 'A2A Protocol not available for your account');
        return;
      }

      // Set up authenticated connection
      ws.userId = user.id;
      ws.tenantId = user.id; // Using userId as tenantId for simplicity
      ws.authenticated = true;
      ws.lastPing = startTime;

      // Add to tenant channel
      this.addToTenantChannel(ws);

      console.log(`[A2A WebSocket] Tenant ${ws.tenantId} connected (${this.getTenantClientCount(ws.tenantId)} clients)`);

      // Send welcome message
      this.sendToClient(ws, {
        type: 'connection_established',
        tenantId: ws.tenantId,
        data: { 
          message: 'Connected to A2A real-time updates',
          clientCount: this.getTenantClientCount(ws.tenantId)
        },
        timestamp: new Date().toISOString()
      });

      // Set up ping/pong for connection health
      ws.on('pong', () => {
        ws.lastPing = Date.now();
      });

      // Handle messages from client
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleClientMessage(ws, message);
        } catch (error) {
          console.error('[A2A WebSocket] Invalid message format:', error);
        }
      });

      // Handle disconnection
      ws.on('close', () => {
        this.removeFromTenantChannel(ws);
        console.log(`[A2A WebSocket] Tenant ${ws.tenantId} disconnected`);
      });

      // Log connection for audit compliance
      await this.storage.createAuditLog({
        agentId: 'websocket_manager',
        action: 'a2a_websocket_connected',
        data: JSON.stringify({ 
          tenantId: ws.tenantId, 
          connectionTime: startTime,
          clientCount: this.getTenantClientCount(ws.tenantId)
        }),
        userId: user.id
      });

    } catch (error) {
      console.error('[A2A WebSocket] Connection error:', error);
      ws.close(1011, 'Internal server error');
    }
  }

  private async handleSessionConnection(ws: AuthenticatedWebSocket, request: IncomingMessage) {
    const startTime = Date.now();
    
    try {
      // For session-based connections, we'll temporarily skip authentication
      // since we can't access session data in WebSocket handshake
      // In production, you'd need proper session validation
      console.log('[A2A WebSocket] Session-based connection attempt');
      
      // For now, we'll close the connection as session-based WebSocket needs more work
      ws.close(1008, 'Session-based WebSocket not yet implemented');
      
    } catch (error) {
      console.error('[A2A WebSocket] Session connection error:', error);
      ws.close(1011, 'Internal server error');
    }
  }

  private handleClientMessage(ws: AuthenticatedWebSocket, message: any) {
    if (!ws.authenticated || !ws.tenantId) return;

    switch (message.type) {
      case 'ping':
        this.sendToClient(ws, {
          type: 'pong',
          tenantId: ws.tenantId,
          data: { timestamp: new Date().toISOString() },
          timestamp: new Date().toISOString()
        });
        break;
      
      case 'subscribe':
        // Already subscribed to tenant channel on connection
        this.sendToClient(ws, {
          type: 'subscription_confirmed',
          tenantId: ws.tenantId,
          data: { channel: `tenant:${ws.tenantId}:a2a` },
          timestamp: new Date().toISOString()
        });
        break;
      
      default:
        console.log(`[A2A WebSocket] Unknown message type: ${message.type}`);
    }
  }

  private addToTenantChannel(ws: AuthenticatedWebSocket) {
    if (!ws.tenantId) return;

    if (!this.tenantChannels.has(ws.tenantId)) {
      this.tenantChannels.set(ws.tenantId, {
        tenantId: ws.tenantId,
        clients: new Set()
      });
    }

    const channel = this.tenantChannels.get(ws.tenantId)!;
    channel.clients.add(ws);
  }

  private removeFromTenantChannel(ws: AuthenticatedWebSocket) {
    if (!ws.tenantId) return;

    const channel = this.tenantChannels.get(ws.tenantId);
    if (channel) {
      channel.clients.delete(ws);
      
      // Remove empty channels
      if (channel.clients.size === 0) {
        this.tenantChannels.delete(ws.tenantId);
      }
    }
  }

  private getTenantClientCount(tenantId: number): number {
    const channel = this.tenantChannels.get(tenantId);
    return channel ? channel.clients.size : 0;
  }

  private sendToClient(ws: AuthenticatedWebSocket, event: A2AEvent) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(event));
      } catch (error) {
        console.error('[A2A WebSocket] Failed to send message to client:', error);
      }
    }
  }

  private cleanupDisconnectedClients() {
    let cleanedCount = 0;
    
    for (const [tenantId, channel] of Array.from(this.tenantChannels.entries())) {
      const deadClients = new Set<AuthenticatedWebSocket>();
      
      for (const client of Array.from(channel.clients)) {
        if (client.readyState !== WebSocket.OPEN) {
          deadClients.add(client);
        } else {
          // Send ping to check connection health
          const now = Date.now();
          if (client.lastPing && now - client.lastPing > 60000) {
            try {
              client.ping();
            } catch (error) {
              deadClients.add(client);
            }
          }
        }
      }
      
      // Remove dead clients
      for (const deadClient of Array.from(deadClients)) {
        channel.clients.delete(deadClient);
        cleanedCount++;
      }
      
      // Remove empty channels
      if (channel.clients.size === 0) {
        this.tenantChannels.delete(tenantId);
      }
    }
    
    if (cleanedCount > 0) {
      console.log(`[A2A WebSocket] Cleaned up ${cleanedCount} disconnected clients`);
    }
  }

  // Public method to broadcast events to specific tenant
  async broadcastToTenant(tenantId: number, event: Omit<A2AEvent, 'tenantId' | 'timestamp'>) {
    if (!this.isA2AEnabled) return;

    const channel = this.tenantChannels.get(tenantId);
    if (!channel || channel.clients.size === 0) {
      return; // No clients connected for this tenant
    }

    const fullEvent: A2AEvent = {
      ...event,
      tenantId,
      timestamp: new Date().toISOString()
    };

    // Send to all clients in the tenant channel
    const sentCount = await Promise.all(
      Array.from(channel.clients).map(async (client) => {
        try {
          this.sendToClient(client, fullEvent);
          return 1;
        } catch (error) {
          console.error('[A2A WebSocket] Failed to send to client:', error);
          return 0;
        }
      })
    );

    const successCount = sentCount.reduce((a: number, b: number) => a + b, 0);
    
    console.log(`[A2A WebSocket] Broadcasted ${event.type} to ${successCount}/${channel.clients.size} clients (tenant ${tenantId})`);

    // Log broadcast for audit compliance
    try {
      await this.storage.createAuditLog({
        agentId: 'websocket_manager',
        action: 'a2a_event_broadcasted',
        data: JSON.stringify({ 
          eventType: event.type,
          tenantId,
          clientCount: successCount,
          timestamp: fullEvent.timestamp
        }),
        userId: tenantId
      });
    } catch (error) {
      console.error('[A2A WebSocket] Failed to log broadcast event:', error);
    }
  }

  // Helper methods for different event types
  async broadcastMessageEvent(tenantId: number, type: 'message_created' | 'message_updated', messageData: any) {
    await this.broadcastToTenant(tenantId, {
      type,
      data: messageData,
      metadata: { source: 'a2a_protocol' }
    });
  }

  async broadcastPolicyEvent(tenantId: number, type: 'policy_created' | 'policy_updated' | 'policy_deleted', policyData: any) {
    await this.broadcastToTenant(tenantId, {
      type,
      data: policyData,
      metadata: { source: 'a2a_protocol' }
    });
  }

  async broadcastWorkflowEvent(tenantId: number, type: 'workflow_created' | 'workflow_updated' | 'workflow_deleted', workflowData: any) {
    await this.broadcastToTenant(tenantId, {
      type,
      data: workflowData,
      metadata: { source: 'a2a_protocol' }
    });
  }

  // Get connection statistics for monitoring
  getStats() {
    const totalChannels = this.tenantChannels.size;
    const totalClients = Array.from(this.tenantChannels.values())
      .reduce((total, channel) => total + channel.clients.size, 0);
    
    return {
      enabled: this.isA2AEnabled,
      totalChannels,
      totalClients,
      channels: Array.from(this.tenantChannels.entries()).map(([tenantId, channel]) => ({
        tenantId,
        clientCount: channel.clients.size
      }))
    };
  }
}

// Global instance
let wsManager: A2AWebSocketManager | null = null;

export function initializeWebSocketManager(storage: IStorage) {
  wsManager = new A2AWebSocketManager(storage);
  return wsManager;
}

export function getWebSocketManager(): A2AWebSocketManager | null {
  return wsManager;
}
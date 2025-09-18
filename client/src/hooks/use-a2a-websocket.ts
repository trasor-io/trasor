// WebSocket functionality completely disabled
// Session-based WebSocket authentication not yet implemented

interface A2AEvent {
  type: 'message_created' | 'message_updated' | 'policy_created' | 'policy_updated' | 'policy_deleted' | 'workflow_created' | 'workflow_updated' | 'workflow_deleted' | 'connection_established' | 'pong' | 'subscription_confirmed';
  tenantId: number;
  data: any;
  timestamp: string;
  signature?: string;
  metadata?: any;
}

export function useA2AWebSocket() {
  // WebSocket completely disabled - return static offline state
  return {
    connected: false,
    lastEvent: null as A2AEvent | null,
    eventCount: 0,
    reconnectAttempts: 0,
    lastConnectedAt: null as string | null,
    connect: () => console.log('[A2A WebSocket] WebSocket disabled - using HTTP polling'),
    disconnect: () => console.log('[A2A WebSocket] WebSocket disabled'),
    sendMessage: () => false,
    isEnabled: false
  };
}
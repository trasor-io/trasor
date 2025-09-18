import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MessageSquare, 
  Shield, 
  Workflow, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  XCircle,
  Search,
  Filter,
  Eye,
  Activity,
  Hash,
  TrendingUp,
  BarChart3,
  Info,
  Lock,
  RefreshCw
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { useA2AFeature } from '@/hooks/use-a2a-feature';
import { A2ARealTimeIndicator } from '@/components/a2a-real-time-indicator';
// import { useA2AWebSocket } from '@/hooks/use-a2a-websocket'; // Disabled: Session-based WebSocket not yet implemented

// Types based on schema
interface A2AMessage {
  id: number;
  messageId: string;
  senderId: string;
  recipientId: string;
  action: string;
  payload: string | null;
  timestamp: string;
  signature: string;
  hash: string;
  previousHash: string | null;
  status: 'pending' | 'delivered' | 'processed' | 'failed';
  userId: number;
  verified: boolean;
  latency: number | null;
  metadata: string | null;
}

interface A2APolicy {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  rules: string; // JSON string
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface A2AWorkflow {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  config: string; // JSON string
  isActive: boolean;
  totalMessages: number;
  lastExecuted: string | null;
  createdAt: string;
  updatedAt: string;
}

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const variants = {
    pending: { icon: Clock, variant: 'secondary' as const, label: 'Pending' },
    delivered: { icon: CheckCircle, variant: 'default' as const, label: 'Delivered' },
    processed: { icon: Activity, variant: 'default' as const, label: 'Processed' },
    failed: { icon: XCircle, variant: 'destructive' as const, label: 'Failed' },
  };
  
  const config = variants[status as keyof typeof variants] || variants.pending;
  const IconComponent = config.icon;
  
  return (
    <Badge variant={config.variant} className="flex items-center gap-1">
      <IconComponent size={12} />
      {config.label}
    </Badge>
  );
}

// Messages Tab Component
function MessagesTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [agentFilter, setAgentFilter] = useState('');
  const [messageType, setMessageType] = useState<string>('all');
  const queryClient = useQueryClient();

  // Fetch A2A Protocol messages with cache busting
  const { data: a2aMessages, isLoading: isLoadingA2A, error: errorA2A, refetch: refetchA2A } = useQuery<A2AMessage[]>({
    queryKey: ['/v1/a2a/messages/session?limit=50', Math.floor(Date.now() / 5000)], // Add timestamp to bust cache every 5 seconds
    queryFn: async () => {
      const response = await fetch('/v1/a2a/messages/session?limit=50', {
        credentials: 'same-origin',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch A2A messages');
      const data = await response.json();
      console.log('[A2A Dashboard] Fetched', data.length, 'A2A protocol messages');
      return data;
    },
    enabled: true,
    refetchInterval: 5000, // More frequent updates
    refetchOnWindowFocus: true,
    staleTime: 0,
    gcTime: 0, // Use gcTime instead of cacheTime in TanStack Query v5
    retry: (failureCount, error) => {
      console.error('A2A Messages query failed:', error);
      return failureCount < 2;
    },
  });

  // Fetch regular audit logs that contain A2A activity - use the default query function
  const { data: auditLogsData, isLoading: isLoadingAudit, error: errorAudit, refetch: refetchAudit } = useQuery<{logs: any[]}>({
    queryKey: ['/v1/logs/session?limit=100'],
    enabled: true,
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    staleTime: 0,
    gcTime: 0, // Use gcTime instead of cacheTime in TanStack Query v5
  });

  // Process audit logs to filter for A2A related entries
  const auditLogs = useMemo(() => {
    if (!auditLogsData?.logs) return [];
    return auditLogsData.logs.filter((log: any) => 
      log.action.includes('a2a_message') || 
      log.agentId === 'agent_beta' || 
      log.agentId === 'agent_charlie' ||
      (log.data && log.data.includes('a2a'))
    );
  }, [auditLogsData]);

  const isLoading = isLoadingA2A || isLoadingAudit;
  const error = errorA2A || errorAudit;

  // Combine and filter all A2A related data - wait for both queries to complete
  const allMessages = useMemo(() => {
    // Don't process until both queries have completed their initial load
    if (isLoadingA2A || isLoadingAudit) {
      return [];
    }
    
    const combinedMessages = [];
    
    // Add A2A Protocol messages first (they're more important)
    if (a2aMessages && a2aMessages.length > 0) {
      const protocolMessages = a2aMessages.map(msg => ({
        ...msg,
        type: 'a2a_protocol',
        displayName: `${msg.senderId} → ${msg.recipientId}`,
        timestamp: msg.timestamp,
        content: msg.payload || 'No payload'
      }));
      combinedMessages.push(...protocolMessages);
    }
    
    // Add relevant audit logs 
    if (auditLogs && auditLogs.length > 0) {
      const auditMessages = auditLogs.map(log => ({
        id: `audit_${log.id}`,
        messageId: `audit_${log.id}`,
        senderId: log.agentId,
        recipientId: 'system',
        action: log.action,
        payload: log.data,
        timestamp: log.timestamp,
        status: log.status || 'completed',
        verified: log.verified,
        type: 'audit_log',
        displayName: `${log.agentId} (${log.action})`,
        content: log.data || 'No data'
      }));
      combinedMessages.push(...auditMessages);
    }
    
    // Sort by timestamp (newest first)
    return combinedMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [a2aMessages, auditLogs, isLoadingA2A, isLoadingAudit]);

  const filteredMessages = useMemo(() => {
    return allMessages.filter(message => {
      const matchesSearch = searchTerm === '' || 
        message.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.senderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (message.recipientId && message.recipientId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        message.messageId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
      
      const matchesAgent = agentFilter === '' || 
        message.senderId.toLowerCase().includes(agentFilter.toLowerCase()) ||
        (message.recipientId && message.recipientId.toLowerCase().includes(agentFilter.toLowerCase()));

      const matchesType = messageType === 'all' || message.type === messageType;
      
      return matchesSearch && matchesStatus && matchesAgent && matchesType;
    });
  }, [allMessages, searchTerm, statusFilter, agentFilter, messageType]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    console.error('A2A Messages display error:', error);
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load A2A messages: {error.message || 'Unknown error'}
          <br />
          <small className="text-xs mt-1 block">Check browser console for details</small>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Read-only mode notice */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          A2A Protocol is currently in read-only mode. You can view messages but cannot send or modify them.
        </AlertDescription>
      </Alert>

      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">A2A Activity</h3>
          <p className="text-sm text-gray-600">
            {filteredMessages?.length || 0} items found ({(a2aMessages?.length || 0)} protocol messages, {(auditLogs?.length || 0)} audit logs)
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            // Invalidate both query caches and force fresh fetch
            queryClient.invalidateQueries({ queryKey: ['/v1/a2a/messages/session'] });
            queryClient.invalidateQueries({ queryKey: ['/v1/logs/session'] });
            refetchA2A();
            refetchAudit();
          }}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search messages, agents, or actions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="processed">Processed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={messageType} onValueChange={setMessageType}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="a2a_protocol">A2A Protocol</SelectItem>
            <SelectItem value="audit_log">Audit Logs</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Filter by agent..."
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
          className="w-full sm:w-48"
        />
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No activity found</p>
              <p className="text-gray-600">
                {allMessages?.length === 0 
                  ? "No A2A activity detected yet." 
                  : "No activity matches your current filters."}
              </p>

            </CardContent>
          </Card>
        ) : (
          filteredMessages.map((message, index) => (
            <Card key={`${message.type}-${message.id}-${index}`} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {message.type === 'a2a_protocol' ? (
                      <MessageSquare className="h-4 w-4 text-blue-500" />
                    ) : (
                      <Activity className="h-4 w-4 text-orange-500" />
                    )}
                    <Badge variant={message.type === 'a2a_protocol' ? 'default' : 'secondary'} className="text-xs">
                      {message.type === 'a2a_protocol' ? 'A2A Protocol' : 'Audit Log'}
                    </Badge>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {message.messageId}
                    </code>
                    <StatusBadge status={message.status} />
                    {message.verified && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <CheckCircle size={12} className="mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">From</p>
                    <code className="text-sm bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      {message.senderId}
                    </code>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">To</p>
                    <code className="text-sm bg-purple-50 text-purple-700 px-2 py-1 rounded">
                      {message.recipientId || 'system'}
                    </code>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Action</p>
                    <Badge variant="outline">{message.action}</Badge>
                  </div>
                  {(message as any).latency && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Latency</p>
                      <span className="text-sm text-gray-600">{(message as any).latency}ms</span>
                    </div>
                  )}
                </div>

                {message.payload && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Payload</p>
                    <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                      {(() => {
                        try {
                          // Try to parse as JSON first
                          const parsed = JSON.parse(message.payload);
                          return JSON.stringify(parsed, null, 2);
                        } catch {
                          // If it's not JSON, display as plain text
                          return message.payload;
                        }
                      })()}
                    </pre>
                  </div>
                )}

                {(message as any).hash && (
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    <span>Hash: {(message as any).hash.substring(0, 16)}...</span>
                    {(message as any).previousHash && (
                      <span className="ml-4">Previous: {(message as any).previousHash.substring(0, 16)}...</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Policies Tab Component
function PoliciesTab() {
  const { data: policies, isLoading, error } = useQuery<A2APolicy[]>({
    queryKey: ['/v1/a2a/policies/session'],
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load A2A policies. Please check your connection and try again.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Read-only mode notice */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          A2A Protocol is currently in read-only mode. You can view policies but cannot create or modify them.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {!policies || policies.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No policies found</p>
              <p className="text-gray-600">No A2A policies have been created yet.</p>
            </CardContent>
          </Card>
        ) : (
          policies.map((policy) => (
            <Card key={policy.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-lg">{policy.name}</CardTitle>
                    <Badge variant={policy.isActive ? 'default' : 'secondary'}>
                      {policy.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-500">
                    ID: {policy.id}
                  </div>
                </div>
                {policy.description && (
                  <CardDescription>{policy.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Rules</p>
                  <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                    {JSON.stringify(JSON.parse(policy.rules), null, 2)}
                  </pre>
                </div>
                <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
                  <span>Created: {format(new Date(policy.createdAt), 'MMM d, yyyy HH:mm')}</span>
                  <span>Updated: {format(new Date(policy.updatedAt), 'MMM d, yyyy HH:mm')}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Workflows Tab Component
function WorkflowsTab() {
  const { data: workflows, isLoading, error } = useQuery<A2AWorkflow[]>({
    queryKey: ['/v1/a2a/workflows/session'],
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load A2A workflows. Please check your connection and try again.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Read-only mode notice */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          A2A Protocol is currently in read-only mode. You can view workflows but cannot create or modify them.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {!workflows || workflows.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No workflows found</p>
              <p className="text-gray-600">No A2A workflows have been created yet.</p>
            </CardContent>
          </Card>
        ) : (
          workflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-lg">{workflow.name}</CardTitle>
                    <Badge variant={workflow.isActive ? 'default' : 'secondary'}>
                      {workflow.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-500">
                    ID: {workflow.id}
                  </div>
                </div>
                {workflow.description && (
                  <CardDescription>{workflow.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{workflow.totalMessages}</p>
                    <p className="text-sm text-gray-600">Total Messages</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {workflow.lastExecuted ? '✓' : '—'}
                    </p>
                    <p className="text-sm text-gray-600">Last Executed</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {workflow.isActive ? '🟢' : '🔴'}
                    </p>
                    <p className="text-sm text-gray-600">Status</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Configuration</p>
                  <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                    {JSON.stringify(JSON.parse(workflow.config), null, 2)}
                  </pre>
                </div>

                <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
                  <span>Created: {format(new Date(workflow.createdAt), 'MMM d, yyyy HH:mm')}</span>
                  {workflow.lastExecuted && (
                    <span>Last run: {formatDistanceToNow(new Date(workflow.lastExecuted), { addSuffix: true })}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Main A2A Dashboard Component (Read-Only)
export default function A2ADashboardReadOnly() {
  const { isA2AEnabled, isLoading } = useA2AFeature();
  // const { connected, lastEvent, eventCount } = useA2AWebSocket(); // Disabled: Using HTTP polling instead

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!isA2AEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">A2A Protocol Unavailable</p>
            <p className="text-gray-600 mb-4">
              The A2A Protocol feature is currently disabled on this instance.
            </p>
            <p className="text-sm text-gray-500">
              Contact your administrator to enable A2A Protocol access.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-green-600" />
              <h1 className="text-3xl font-bold text-gray-900">A2A Protocol Dashboard</h1>
              <Badge variant="outline" className="text-orange-600 border-orange-600">
                Read-Only Mode
              </Badge>
            </div>
            <A2ARealTimeIndicator />
          </div>
          <p className="text-gray-600">
            Monitor and analyze Agent-to-Agent communications, policies, and workflows.
            <span className="ml-2 text-blue-600">
              • Updates via HTTP polling (every 5 seconds)
            </span>
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="messages" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="messages" className="flex items-center gap-2">
              <MessageSquare size={16} />
              Messages
            </TabsTrigger>
            <TabsTrigger value="policies" className="flex items-center gap-2">
              <Shield size={16} />
              Policies  
            </TabsTrigger>
            <TabsTrigger value="workflows" className="flex items-center gap-2">
              <Workflow size={16} />
              Workflows
            </TabsTrigger>
          </TabsList>

          <TabsContent value="messages">
            <MessagesTab />
          </TabsContent>

          <TabsContent value="policies">
            <PoliciesTab />
          </TabsContent>

          <TabsContent value="workflows">
            <WorkflowsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
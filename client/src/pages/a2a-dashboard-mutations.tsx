import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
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
  Plus,
  Edit,
  Trash2,
  Send
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { useA2AFeature } from '@/hooks/use-a2a-feature';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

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

// Form schemas
const messageSchema = z.object({
  senderId: z.string().min(1, 'Sender ID is required'),
  recipientId: z.string().min(1, 'Recipient ID is required'),
  action: z.string().min(1, 'Action is required'),
  payload: z.string().optional(),
  metadata: z.string().optional(),
});

const policySchema = z.object({
  name: z.string().min(1, 'Policy name is required'),
  description: z.string().optional(),
  rules: z.string().min(1, 'Rules are required (JSON format)'),
});

const workflowSchema = z.object({
  name: z.string().min(1, 'Workflow name is required'),
  description: z.string().optional(),
  config: z.string().min(1, 'Configuration is required (JSON format)'),
});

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

// Send Message Dialog Component
function SendMessageDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      senderId: '',
      recipientId: '',
      action: '',
      payload: '',
      metadata: ''
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: z.infer<typeof messageSchema>) => {
      return apiRequest('/v1/a2a/send', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Message sent successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/messages'] });
      form.reset();
      setOpen(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to send message",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: z.infer<typeof messageSchema>) => {
    sendMessageMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Send size={16} />
          Send Message
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Send A2A Message</DialogTitle>
          <DialogDescription>
            Send a new agent-to-agent message with proper authentication and chain verification.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="senderId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sender Agent ID</FormLabel>
                    <FormControl>
                      <Input placeholder="agent-sender-id" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recipientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipient Agent ID</FormLabel>
                    <FormControl>
                      <Input placeholder="agent-recipient-id" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="action"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Action</FormLabel>
                  <FormControl>
                    <Input placeholder="task_assignment, data_request, status_update" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="payload"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payload (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder='{"task": "process_data", "priority": "high"}'
                      rows={4}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Optional JSON data to send with the message
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="metadata"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Metadata (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder='{"source": "user_request", "timestamp": "2025-01-01T00:00:00Z"}'
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Optional metadata for tracking and analysis
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={sendMessageMutation.isPending}>
                {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// Create Policy Dialog Component
function CreatePolicyDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(policySchema),
    defaultValues: {
      name: '',
      description: '',
      rules: '{\n  "allow": ["*"],\n  "deny": [],\n  "rateLimit": 100\n}'
    }
  });

  const createPolicyMutation = useMutation({
    mutationFn: async (data: z.infer<typeof policySchema>) => {
      return apiRequest('/v1/a2a/policies', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Policy created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/policies'] });
      form.reset();
      setOpen(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to create policy",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: z.infer<typeof policySchema>) => {
    try {
      // Validate JSON
      JSON.parse(data.rules);
      createPolicyMutation.mutate(data);
    } catch (e) {
      toast({
        title: "Invalid JSON",
        description: "Rules must be valid JSON",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus size={16} />
          Create Policy
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create A2A Policy</DialogTitle>
          <DialogDescription>
            Create a new policy to govern agent-to-agent communication rules.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Policy Name</FormLabel>
                  <FormControl>
                    <Input placeholder="High Priority Agent Policy" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Policy for handling high priority agent communications..."
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rules"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rules (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder='{"allow": ["*"], "deny": [], "rateLimit": 100}'
                      rows={8}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    JSON configuration defining policy rules
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createPolicyMutation.isPending}>
                {createPolicyMutation.isPending ? "Creating..." : "Create Policy"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// Create Workflow Dialog Component  
function CreateWorkflowDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(workflowSchema),
    defaultValues: {
      name: '',
      description: '',
      config: '{\n  "steps": [\n    {\n      "id": "step1",\n      "action": "validate",\n      "next": "step2"\n    }\n  ],\n  "timeout": 30000\n}'
    }
  });

  const createWorkflowMutation = useMutation({
    mutationFn: async (data: z.infer<typeof workflowSchema>) => {
      return apiRequest('/v1/a2a/workflows', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Workflow created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/workflows'] });
      form.reset();
      setOpen(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to create workflow",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: z.infer<typeof workflowSchema>) => {
    try {
      // Validate JSON
      JSON.parse(data.config);
      createWorkflowMutation.mutate(data);
    } catch (e) {
      toast({
        title: "Invalid JSON",
        description: "Configuration must be valid JSON",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus size={16} />
          Create Workflow
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create A2A Workflow</DialogTitle>
          <DialogDescription>
            Create a new workflow to orchestrate agent-to-agent communication patterns.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workflow Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Data Processing Workflow" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Workflow for coordinating data processing between multiple agents..."
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="config"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Configuration (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder='{"steps": [{"id": "step1", "action": "validate"}]}'
                      rows={8}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    JSON configuration defining workflow steps and behavior
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createWorkflowMutation.isPending}>
                {createWorkflowMutation.isPending ? "Creating..." : "Create Workflow"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// Messages Tab Component with mutations
function MessagesTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [agentFilter, setAgentFilter] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages, isLoading, error } = useQuery<A2AMessage[]>({
    queryKey: ['/v1/a2a/messages'],
    enabled: true,
  });

  // Update message status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest(`/v1/a2a/messages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Message status updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/messages'] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to update message status",
        variant: "destructive"
      });
    }
  });

  // Filter messages based on search and filters
  const filteredMessages = useMemo(() => {
    if (!messages) return [];
    
    return messages.filter(message => {
      const matchesSearch = searchTerm === '' || 
        message.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.senderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.recipientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.messageId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
      
      const matchesAgent = agentFilter === '' || 
        message.senderId.toLowerCase().includes(agentFilter.toLowerCase()) ||
        message.recipientId.toLowerCase().includes(agentFilter.toLowerCase());
      
      return matchesSearch && matchesStatus && matchesAgent;
    });
  }, [messages, searchTerm, statusFilter, agentFilter]);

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
          Failed to load A2A messages. Please check your connection and try again.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Send Message button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">A2A Messages</h3>
          <p className="text-sm text-gray-600">Send and manage agent-to-agent messages</p>
        </div>
        <SendMessageDialog />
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
              <p className="text-lg font-medium text-gray-900 mb-2">No messages found</p>
              <p className="text-gray-600 mb-4">
                {messages?.length === 0 
                  ? "No A2A messages have been sent yet." 
                  : "No messages match your current filters."}
              </p>
              <SendMessageDialog />
            </CardContent>
          </Card>
        ) : (
          filteredMessages.map((message) => (
            <Card key={message.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Hash className="h-4 w-4 text-gray-400" />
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
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                    </span>
                    <Select 
                      value={message.status} 
                      onValueChange={(status) => updateStatusMutation.mutate({ id: message.id, status })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="processed">Processed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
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
                      {message.recipientId}
                    </code>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Action</p>
                    <Badge variant="outline">{message.action}</Badge>
                  </div>
                  {message.latency && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Latency</p>
                      <span className="text-sm text-gray-600">{message.latency}ms</span>
                    </div>
                  )}
                </div>

                {message.payload && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Payload</p>
                    <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                      {JSON.stringify(JSON.parse(message.payload), null, 2)}
                    </pre>
                  </div>
                )}

                <div className="text-xs text-gray-500 pt-2 border-t">
                  <span>Hash: {message.hash.substring(0, 16)}...</span>
                  {message.previousHash && (
                    <span className="ml-4">Previous: {message.previousHash.substring(0, 16)}...</span>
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

// Delete Confirmation Dialog Component
function DeleteConfirmDialog({ 
  open, 
  onOpenChange, 
  title, 
  description, 
  onConfirm, 
  isPending 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  title: string; 
  description: string; 
  onConfirm: () => void; 
  isPending: boolean; 
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Policies Tab Component with mutations
function PoliciesTab() {
  const [deletePolicy, setDeletePolicy] = useState<A2APolicy | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: policies, isLoading, error } = useQuery<A2APolicy[]>({
    queryKey: ['/v1/a2a/policies'],
    enabled: true,
  });

  // Delete policy mutation
  const deletePolicyMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/v1/a2a/policies/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Policy deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/policies'] });
      setDeletePolicy(null);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to delete policy",
        variant: "destructive"
      });
    }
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
      {/* Header with Create Policy button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">A2A Policies</h3>
          <p className="text-sm text-gray-600">Create and manage agent communication policies</p>
        </div>
        <CreatePolicyDialog />
      </div>

      <div className="space-y-4">
        {!policies || policies.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No policies found</p>
              <p className="text-gray-600 mb-4">No A2A policies have been created yet.</p>
              <CreatePolicyDialog />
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
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">ID: {policy.id}</span>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      onClick={() => setDeletePolicy(policy)}
                      className="flex items-center gap-1"
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog 
        open={!!deletePolicy}
        onOpenChange={() => setDeletePolicy(null)}
        title="Delete Policy"
        description={`Are you sure you want to delete the policy "${deletePolicy?.name}"? This action cannot be undone.`}
        onConfirm={() => deletePolicy && deletePolicyMutation.mutate(deletePolicy.id)}
        isPending={deletePolicyMutation.isPending}
      />
    </div>
  );
}

// Workflows Tab Component with mutations
function WorkflowsTab() {
  const [deleteWorkflow, setDeleteWorkflow] = useState<A2AWorkflow | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workflows, isLoading, error } = useQuery<A2AWorkflow[]>({
    queryKey: ['/v1/a2a/workflows'],
    enabled: true,
  });

  // Delete workflow mutation
  const deleteWorkflowMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/v1/a2a/workflows/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Workflow deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/v1/a2a/workflows'] });
      setDeleteWorkflow(null);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to delete workflow",
        variant: "destructive"
      });
    }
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
      {/* Header with Create Workflow button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">A2A Workflows</h3>
          <p className="text-sm text-gray-600">Create and manage agent communication workflows</p>
        </div>
        <CreateWorkflowDialog />
      </div>

      <div className="space-y-4">
        {!workflows || workflows.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No workflows found</p>
              <p className="text-gray-600 mb-4">No A2A workflows have been created yet.</p>
              <CreateWorkflowDialog />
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
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">ID: {workflow.id}</span>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      onClick={() => setDeleteWorkflow(workflow)}
                      className="flex items-center gap-1"
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog 
        open={!!deleteWorkflow}
        onOpenChange={() => setDeleteWorkflow(null)}
        title="Delete Workflow"
        description={`Are you sure you want to delete the workflow "${deleteWorkflow?.name}"? This action cannot be undone.`}
        onConfirm={() => deleteWorkflow && deleteWorkflowMutation.mutate(deleteWorkflow.id)}
        isPending={deleteWorkflowMutation.isPending}
      />
    </div>
  );
}

// Main A2A Dashboard Component with mutations enabled
export default function A2ADashboardMutations() {
  const { isA2AEnabled, isLoading } = useA2AFeature();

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
          <div className="flex items-center gap-3 mb-2">
            <Activity className="h-8 w-8 text-green-600" />
            <h1 className="text-3xl font-bold text-gray-900">A2A Protocol Dashboard</h1>
            <Badge variant="outline" className="text-green-600 border-green-600">
              Full Access
            </Badge>
          </div>
          <p className="text-gray-600">
            Send, monitor, and manage Agent-to-Agent communications, policies, and workflows.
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
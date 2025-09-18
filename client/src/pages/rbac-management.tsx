import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, authenticatedApiRequest } from "@/lib/queryClient";
import { 
  Shield, 
  Users, 
  AlertTriangle, 
  Lock, 
  CheckCircle,
  XCircle,
  Info,
  Settings,
  Plus,
  Edit,
  Activity
} from "lucide-react";

// Schema for role assignment
const assignRoleSchema = z.object({
  agentId: z.string().min(1, "Agent is required"),
  roleId: z.number().positive("Role is required"),
  enforcementMode: z.enum(["monitor_only", "block_violations", "alert_and_block"])
});

type AssignRoleForm = z.infer<typeof assignRoleSchema>;

export default function RBACManagement() {
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  
  // Fetch agents
  const { data: agentsData, isLoading: loadingAgents } = useQuery({
    queryKey: ['/v1/agents'],
  });
  const agents = agentsData?.agents || [];

  // Fetch roles
  const { data: rolesData, isLoading: loadingRoles } = useQuery({
    queryKey: ['/v1/rbac/roles'],
  });
  const roles = rolesData || [];

  // Fetch violations
  const { data: violationsData, isLoading: loadingViolations } = useQuery({
    queryKey: ['/v1/rbac/violations'],
    refetchInterval: 5000, // Refresh every 5 seconds
  });
  const violations = violationsData || [];

  // Mutation for assigning role
  const assignRoleMutation = useMutation({
    mutationFn: async (data: AssignRoleForm) => {
      return authenticatedApiRequest(`/v1/agents/${data.agentId}/role`, {
        method: 'POST',
        body: JSON.stringify({
          roleId: data.roleId,
          enforcementMode: data.enforcementMode
        })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/v1/agents'] });
      queryClient.invalidateQueries({ queryKey: ['/v1/rbac/violations'] });
      toast({
        title: "Role Assigned",
        description: "Agent role has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to assign role. Please try again.",
        variant: "destructive",
      });
    }
  });

  const form = useForm<AssignRoleForm>({
    resolver: zodResolver(assignRoleSchema),
    defaultValues: {
      enforcementMode: "monitor_only"
    }
  });

  const onSubmit = (data: AssignRoleForm) => {
    assignRoleMutation.mutate(data);
  };

  const getEnforcementBadge = (mode: string) => {
    switch(mode) {
      case 'monitor_only':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Monitor Only</Badge>;
      case 'block_violations':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-700">Block Violations</Badge>;
      case 'alert_and_block':
        return <Badge variant="secondary" className="bg-red-100 text-red-700">Alert & Block</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch(severity) {
      case 'critical':
        return <Badge className="bg-red-600 text-white">Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-600 text-white">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-600 text-white">Medium</Badge>;
      case 'low':
        return <Badge className="bg-blue-600 text-white">Low</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const defaultRoles = [
    { name: "Reader", permissions: ["read_data", "view_logs"], description: "Can only read data and view logs" },
    { name: "Writer", permissions: ["read_data", "create_record", "update_data"], description: "Can create and update records" },
    { name: "Executor", permissions: ["read_data", "create_record", "execute_transaction"], description: "Can perform transactions" },
    { name: "Admin", permissions: ["*"], description: "Full access to all actions" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Role-Based Access Control</h1>
        <p className="text-neutral-600 mt-1">
          Manage agent permissions and monitor security violations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Agents</CardTitle>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
            <p className="text-xs text-gray-500 mt-1">Registered agents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Active Roles</CardTitle>
              <Shield className="w-4 h-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length || 4}</div>
            <p className="text-xs text-gray-500 mt-1">Defined roles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Violations (24h)</CardTitle>
              <AlertTriangle className="w-4 h-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{violations.length}</div>
            <p className="text-xs text-gray-500 mt-1">Permission violations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Enforcement Rate</CardTitle>
              <Lock className="w-4 h-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.filter((a: any) => a.enforcementMode !== 'monitor_only').length}/{agents.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">Agents with enforcement</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="agents" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="agents">Agents & Roles</TabsTrigger>
          <TabsTrigger value="roles">Role Definitions</TabsTrigger>
          <TabsTrigger value="violations">Violations</TabsTrigger>
        </TabsList>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Agent Role Assignments</CardTitle>
                  <CardDescription>
                    Manage permissions and enforcement modes for your agents
                  </CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Assign Role
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Assign Agent Role</DialogTitle>
                      <DialogDescription>
                        Select an agent and assign a role with enforcement mode
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="agentId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Agent</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select an agent" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {agents.map((agent: any) => (
                                    <SelectItem key={agent.name} value={agent.name}>
                                      {agent.displayName || agent.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="roleId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Role</FormLabel>
                              <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {defaultRoles.map((role, idx) => (
                                    <SelectItem key={idx} value={(idx + 1).toString()}>
                                      {role.name} - {role.description}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="enforcementMode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Enforcement Mode</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="monitor_only">Monitor Only - Log violations but allow actions</SelectItem>
                                  <SelectItem value="block_violations">Block Violations - Prevent unauthorized actions</SelectItem>
                                  <SelectItem value="alert_and_block">Alert & Block - Block and send alerts</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose how strictly to enforce permissions
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button type="submit" disabled={assignRoleMutation.isPending}>
                          {assignRoleMutation.isPending ? "Assigning..." : "Assign Role"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {loadingAgents ? (
                <div className="text-center py-8">Loading agents...</div>
              ) : agents.length === 0 ? (
                <Alert>
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    No agents registered yet. Agents will appear here after they submit their first audit log.
                  </AlertDescription>
                </Alert>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Enforcement</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.map((agent: any) => (
                      <TableRow key={agent.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div>{agent.displayName || agent.name}</div>
                            <div className="text-xs text-gray-500">{agent.name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {agent.roleId ? (
                            <Badge variant="outline">
                              {defaultRoles[Math.min(agent.roleId - 1, 3)]?.name || 'Custom'}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">No role</span>
                          )}
                        </TableCell>
                        <TableCell>{getEnforcementBadge(agent.enforcementMode)}</TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {new Date(agent.lastActiveAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Roles</CardTitle>
              <CardDescription>
                System-defined roles and their permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {defaultRoles.map((role, idx) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{role.name}</h3>
                        <p className="text-sm text-gray-600">{role.description}</p>
                      </div>
                      <Badge variant="outline">System Role</Badge>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-500 mb-2">Permissions:</p>
                      <div className="flex flex-wrap gap-2">
                        {role.permissions.map((perm, pidx) => (
                          <Badge key={pidx} variant="secondary" className="text-xs">
                            {perm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Alert className="mt-4">
                <Info className="w-4 h-4" />
                <AlertDescription>
                  Custom role creation is available in the Enterprise plan. Contact sales for more information.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Violations Tab */}
        <TabsContent value="violations" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Permission Violations</CardTitle>
                  <CardDescription>
                    Recent unauthorized action attempts
                  </CardDescription>
                </div>
                <Badge variant="outline" className="bg-red-50 text-red-700">
                  <Activity className="w-3 h-3 mr-1" />
                  Live
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loadingViolations ? (
                <div className="text-center py-8">Loading violations...</div>
              ) : violations.length === 0 ? (
                <Alert>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription>
                    No permission violations detected. Your agents are operating within their assigned permissions.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-3">
                  {violations.map((violation: any) => (
                    <div key={violation.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span className="font-medium">{violation.agentId}</span>
                            <span className="text-gray-400">attempted</span>
                            <code className="px-2 py-1 bg-gray-100 rounded text-sm">{violation.action}</code>
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(violation.timestamp).toLocaleString()}
                          </div>
                          {violation.resource && (
                            <div className="text-sm">
                              <span className="text-gray-500">Resource:</span> {violation.resource}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {getSeverityBadge(violation.severity)}
                          {!violation.resolved && (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                              Unresolved
                            </Badge>
                          )}
                        </div>
                      </div>
                      {violation.details && (
                        <details className="mt-3">
                          <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                            View details
                          </summary>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                            {JSON.stringify(JSON.parse(violation.details), null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
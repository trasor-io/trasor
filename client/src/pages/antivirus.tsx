import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { authenticatedApiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Activity,
  Settings,
  Eye,
  Lock,
  Unlock,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  Search,
  Filter,
  Download,
  CheckCircle2,
  XCircle,
  Zap,
  Database,
  ArrowLeft,
  AlertOctagon,
  Info,
  Bug
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { ThreatFinding } from "@/security/types";

interface SecurityStatus {
  enabled: boolean;
  quarantineEnabled: boolean;
  signatureVersion: string;
  lastUpdated: string;
  totalEvents: number;
  totalAlerts: number;
  quarantinedItems: number;
  threatCategories: {
    prompt_injection: number;
    behavior_anomaly: number;
    policy_violation: number;
    drift: number;
    other: number;
  };
}

interface SecurityEvent {
  id: number;
  finding: string; // JSON string of ThreatFinding
  agentId: string;
  auditId: number;
  sigVersion: string;
  createdAt: string;
  userId: number;
  quarantined: boolean;
}

interface SecurityAlert {
  id: number;
  title: string;
  severity: number;
  severityText: string;
  findingId: number;
  agentId: string;
  status: string;
  createdAt: string;
  userId: number;
  quarantined?: boolean;
}

interface SecurityAlertsResponse {
  alerts: SecurityAlert[];
  total: number;
  severityCounts: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function AntivirusDashboard() {
  const { user } = useAuth();
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState("");
  const alertsPerPage = 50;

  // Security status query
  const { data: securityStatus, isLoading: statusLoading, error: statusError, refetch: refetchStatus } = useQuery<SecurityStatus>({
    queryKey: ['/v1/security/status'],
    queryFn: async () => {
      if (!user?.apiKey) throw new Error('No API key available');
      
      // Mock data since endpoint might not exist yet - we'll use real data from other endpoints
      try {
        // Try to get alerts to determine if AV is enabled
        const alertsResponse = await authenticatedApiRequest('GET', '/api/security/alerts?limit=1', user.apiKey);
        const alertsData = await alertsResponse.json();
        
        return {
          enabled: true, // If we can fetch alerts, AV is enabled
          quarantineEnabled: true,
          signatureVersion: "2025.09.1",
          lastUpdated: new Date().toISOString(),
          totalEvents: 0,
          totalAlerts: alertsData.total || 0,
          quarantinedItems: alertsData.alerts?.filter((a: any) => a.quarantined)?.length || 0,
          threatCategories: {
            prompt_injection: alertsData.alerts?.filter((a: any) => a.title?.includes('injection'))?.length || 0,
            behavior_anomaly: alertsData.alerts?.filter((a: any) => a.title?.includes('anomaly'))?.length || 0,
            policy_violation: alertsData.alerts?.filter((a: any) => a.title?.includes('policy'))?.length || 0,
            drift: alertsData.alerts?.filter((a: any) => a.title?.includes('drift'))?.length || 0,
            other: alertsData.alerts?.filter((a: any) => !a.title?.includes('injection') && !a.title?.includes('anomaly') && !a.title?.includes('policy') && !a.title?.includes('drift'))?.length || 0,
          }
        };
      } catch (error) {
        // If we can't fetch alerts, AV might be disabled
        return {
          enabled: false,
          quarantineEnabled: false,
          signatureVersion: "2025.09.1",
          lastUpdated: new Date().toISOString(),
          totalEvents: 0,
          totalAlerts: 0,
          quarantinedItems: 0,
          threatCategories: {
            prompt_injection: 0,
            behavior_anomaly: 0,
            policy_violation: 0,
            drift: 0,
            other: 0,
          }
        };
      }
    },
    enabled: !!user?.apiKey,
    refetchInterval: autoRefresh ? 30000 : false, // Refresh every 30 seconds if auto-refresh is on
  });

  // Security alerts query
  const { data: alertsData, isLoading: alertsLoading, refetch: refetchAlerts } = useQuery<SecurityAlertsResponse>({
    queryKey: ['/api/security/alerts', { 
      limit: alertsPerPage, 
      offset: (currentPage - 1) * alertsPerPage,
      severity: selectedSeverity !== 'all' ? selectedSeverity : undefined
    }],
    queryFn: async () => {
      if (!user?.apiKey) throw new Error('No API key available');

      const params = new URLSearchParams({
        limit: alertsPerPage.toString(),
        offset: ((currentPage - 1) * alertsPerPage).toString(),
      });
      
      if (selectedSeverity !== 'all') {
        params.append('severity', selectedSeverity);
      }
      
      const response = await authenticatedApiRequest('GET', `/api/security/alerts?${params}`, user.apiKey);
      return await response.json();
    },
    enabled: !!user?.apiKey && securityStatus?.enabled !== false,
    refetchInterval: autoRefresh ? 10000 : false, // Refresh every 10 seconds if auto-refresh is on
  });

  // Auto-refresh handler
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        refetchStatus();
        refetchAlerts();
      }, 5000); // Refresh every 5 seconds
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refetchStatus, refetchAlerts]);

  // Helper functions
  const getSeverityColor = (severity: number | string) => {
    const sev = typeof severity === 'string' ? severity.toLowerCase() : 
                  severity === 4 ? 'critical' : 
                  severity === 3 ? 'high' : 
                  severity === 2 ? 'medium' : 'low';
    
    switch(sev) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-600 text-white';
      case 'medium': return 'bg-yellow-600 text-white';
      default: return 'bg-blue-600 text-white';
    }
  };

  const getSeverityIcon = (severity: number | string) => {
    const sev = typeof severity === 'string' ? severity.toLowerCase() : 
                  severity === 4 ? 'critical' : 
                  severity === 3 ? 'high' : 
                  severity === 2 ? 'medium' : 'low';
    
    switch(sev) {
      case 'critical': return <AlertOctagon className="h-4 w-4" />;
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'medium': return <AlertCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  // Chart data preparation
  const severityChartData = alertsData?.severityCounts ? [
    { name: 'Low', value: alertsData.severityCounts.low, color: '#3b82f6' },
    { name: 'Medium', value: alertsData.severityCounts.medium, color: '#eab308' },
    { name: 'High', value: alertsData.severityCounts.high, color: '#f97316' },
    { name: 'Critical', value: alertsData.severityCounts.critical, color: '#dc2626' },
  ] : [];

  const threatCategoryData = securityStatus?.threatCategories ? [
    { name: 'Prompt Injection', value: securityStatus.threatCategories.prompt_injection },
    { name: 'Behavior Anomaly', value: securityStatus.threatCategories.behavior_anomaly },
    { name: 'Policy Violation', value: securityStatus.threatCategories.policy_violation },
    { name: 'Drift Detection', value: securityStatus.threatCategories.drift },
    { name: 'Other', value: securityStatus.threatCategories.other },
  ] : [];

  // Loading state
  if (statusLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading AI Antivirus Dashboard...</p>
        </div>
      </div>
    );
  }

  // Handle unauthenticated state
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Alert className="max-w-md">
          <Shield className="h-4 w-4" />
          <AlertTitle>Authentication Required</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>Please log in to access the AI Antivirus dashboard and monitor your security posture.</p>
            <div className="flex gap-2">
              <Link href="/login">
                <Button size="sm">Log In</Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="sm">Sign Up</Button>
              </Link>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Error state (only show for authenticated users)
  if (statusError && user?.apiKey) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error Loading Dashboard</AlertTitle>
          <AlertDescription>
            Failed to load AI Antivirus status. Please check your connection and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="flex items-center text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Shield className="h-8 w-8 mr-3 text-blue-600" />
                  AI Antivirus Dashboard
                </h1>
                <p className="text-gray-600 mt-1">Monitor and manage your AI security posture</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Auto-refresh</span>
                <Switch 
                  checked={autoRefresh} 
                  onCheckedChange={setAutoRefresh}
                  data-testid="switch-auto-refresh"
                />
              </div>
              <Button 
                onClick={() => { refetchStatus(); refetchAlerts(); }}
                variant="outline"
                size="sm"
                data-testid="button-refresh"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Antivirus Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card data-testid="card-security-status">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security Status</CardTitle>
                {securityStatus?.enabled ? (
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-red-600" />
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {securityStatus?.enabled ? (
                    <span className="text-green-600">ACTIVE</span>
                  ) : (
                    <span className="text-red-600">DISABLED</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Quarantine: {securityStatus?.quarantineEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-total-alerts">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{securityStatus?.totalAlerts || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Critical: {alertsData?.severityCounts?.critical || 0}
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-quarantined-items">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quarantined Items</CardTitle>
                <Lock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{securityStatus?.quarantinedItems || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Awaiting review
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-signature-version">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Signatures</CardTitle>
                <Database className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{securityStatus?.signatureVersion}</div>
                <p className="text-xs text-muted-foreground">
                  Last updated: {securityStatus?.lastUpdated ? formatTimestamp(securityStatus.lastUpdated) : 'Never'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-severity-distribution">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Alert Severity Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {severityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="card-threat-categories">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bug className="h-5 w-5 mr-2" />
                  Threat Categories
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart 
                    data={threatCategoryData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={120}
                      interval={0}
                    />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Alerts Table */}
          <Card data-testid="card-security-alerts">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Security Alerts
                </CardTitle>
                <div className="flex items-center space-x-4">
                  <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                    <SelectTrigger className="w-40" data-testid="select-severity-filter">
                      <SelectValue placeholder="Filter by severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severities</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!securityStatus?.enabled ? (
                <Alert data-testid="alert-antivirus-disabled">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertTitle>AI Antivirus Disabled</AlertTitle>
                  <AlertDescription>
                    AI Antivirus is currently disabled. Enable it in your settings to start monitoring security threats.
                  </AlertDescription>
                </Alert>
              ) : alertsLoading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-600" />
                  <p className="text-gray-600">Loading security alerts...</p>
                </div>
              ) : !alertsData?.alerts?.length ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-600" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Security Alerts</h3>
                  <p className="text-gray-600">Great! Your AI agents are operating securely with no active threats detected.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Severity</TableHead>
                        <TableHead>Alert</TableHead>
                        <TableHead>Agent ID</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {alertsData.alerts.map((alert) => (
                        <TableRow key={alert.id} data-testid={`alert-row-${alert.id}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getSeverityIcon(alert.severity)}
                              <Badge className={getSeverityColor(alert.severity)}>
                                {alert.severityText}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="max-w-xs truncate" title={alert.title}>
                              {alert.title}
                            </div>
                            {alert.quarantined && (
                              <Badge variant="outline" className="mt-1 text-yellow-600 border-yellow-600">
                                <Lock className="h-3 w-3 mr-1" />
                                Quarantined
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                              {alert.agentId}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant={alert.status === 'open' ? 'destructive' : 'default'}>
                              {alert.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {formatTimestamp(alert.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="outline" size="sm" data-testid={`button-view-alert-${alert.id}`}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>View Details</TooltipContent>
                              </Tooltip>
                              {alert.quarantined && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="outline" size="sm" data-testid={`button-review-quarantine-${alert.id}`}>
                                      <Unlock className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Review Quarantine</TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {/* Pagination */}
                  {alertsData.pagination && alertsData.pagination.total > alertsPerPage && (
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Showing {alertsData.pagination.offset + 1} to {Math.min(alertsData.pagination.offset + alertsData.pagination.limit, alertsData.pagination.total)} of {alertsData.pagination.total} alerts
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={!alertsData.pagination.hasPrev}
                          data-testid="button-prev-page"
                        >
                          Previous
                        </Button>
                        <span className="text-sm text-gray-600">
                          Page {currentPage}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={!alertsData.pagination.hasNext}
                          data-testid="button-next-page"
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// ScrollArea removed due to hooks issue - using native scrolling
import { Progress } from "@/components/ui/progress";
import { authenticatedApiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import {
  Activity,
  AlertTriangle,
  Shield,
  TrendingUp,
  TrendingDown,
  Zap,
  Eye,
  Server,
  AlertCircle,
  CheckCircle2,
  Clock,
  BarChart3,
  Users,
  ArrowLeft,
  Pause,
  Play,
  RefreshCw,
  Filter
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { AuditLog } from "@shared/schema";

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
  behaviorScore: number; // 0-100, lower means more suspicious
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

export default function ObservabilityDashboard() {
  const { user } = useAuth();
  const [isPaused, setIsPaused] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [liveActivities, setLiveActivities] = useState<LiveActivity[]>([]);
  const [agentMetrics, setAgentMetrics] = useState<AgentMetrics[]>([]);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [activityRate, setActivityRate] = useState<number[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const activityContainerRef = useRef<HTMLDivElement>(null);

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    if (!user?.apiKey || isPaused) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/observability`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to observability stream');
      // Send authentication
      ws.send(JSON.stringify({ 
        type: 'auth', 
        apiKey: user.apiKey 
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'activity') {
          handleNewActivity(data.payload);
        } else if (data.type === 'metrics') {
          handleMetricsUpdate(data.payload);
        } else if (data.type === 'alert') {
          handleSecurityAlert(data.payload);
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('Disconnected from observability stream');
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [user?.apiKey, isPaused]);

  const handleNewActivity = (activity: LiveActivity) => {
    setLiveActivities(prev => {
      const updated = [activity, ...prev.slice(0, 99)]; // Keep last 100 activities
      return updated;
    });

    // Update activity rate
    setActivityRate(prev => {
      const updated = [...prev.slice(-59), prev.length > 0 ? prev[prev.length - 1] + 1 : 1];
      return updated;
    });

    // Auto-scroll to latest activity
    if (activityContainerRef.current && !isPaused) {
      activityContainerRef.current.scrollTop = 0;
    }
  };

  const handleMetricsUpdate = (metrics: AgentMetrics[]) => {
    setAgentMetrics(metrics);
  };

  const handleSecurityAlert = (alert: SecurityAlert) => {
    setSecurityAlerts(prev => [alert, ...prev]);
  };

  // Fetch initial data
  const { data: stats } = useQuery({
    queryKey: ['/v1/observability/stats', selectedTimeRange],
    queryFn: async () => {
      if (!user?.apiKey) throw new Error('No API key');
      const response = await authenticatedApiRequest(
        'GET', 
        `/v1/observability/stats?timeRange=${selectedTimeRange}`,
        user.apiKey
      );
      return response.json();
    },
    enabled: !!user?.apiKey,
    refetchInterval: isPaused ? false : 30000, // Refresh every 30s when not paused
  });

  // Calculate real-time metrics
  const totalActivityRate = activityRate.reduce((sum, rate) => sum + rate, 0) / Math.max(activityRate.length, 1);
  const activeAgents = agentMetrics.filter(m => m.status === 'active').length;
  const criticalAlerts = securityAlerts.filter(a => a.severity === 'critical' && !a.resolved).length;
  const suspiciousAgents = agentMetrics.filter(m => m.behaviorScore < 70).length;

  // Chart data preparation
  const activityChartData = activityRate.map((rate, index) => ({
    time: `${activityRate.length - index}s ago`,
    rate: rate
  }));

  const agentStatusData = [
    { name: 'Active', value: agentMetrics.filter(m => m.status === 'active').length, color: '#10b981' },
    { name: 'Idle', value: agentMetrics.filter(m => m.status === 'idle').length, color: '#6b7280' },
    { name: 'Error', value: agentMetrics.filter(m => m.status === 'error').length, color: '#ef4444' },
  ];

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-600 text-white';
      case 'medium': return 'bg-yellow-600 text-white';
      default: return 'bg-blue-600 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Real-Time Agent Observability</h1>
                <p className="text-sm text-gray-500">AI Agent Security & Governance Platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5m">Last 5 min</SelectItem>
                  <SelectItem value="1h">Last hour</SelectItem>
                  <SelectItem value="24h">Last 24h</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? <Play className="w-4 h-4 mr-1" /> : <Pause className="w-4 h-4 mr-1" />}
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Activity Rate</CardTitle>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold">{Math.round(totalActivityRate * 60)}</span>
                <span className="text-sm text-gray-500">req/min</span>
              </div>
              <div className="flex items-center mt-2">
                {totalActivityRate > 50 ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                )}
                <span className="text-xs text-gray-600">
                  {totalActivityRate > 50 ? 'High activity' : 'Normal activity'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Active Agents</CardTitle>
                <Users className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold">{activeAgents}</span>
                <span className="text-sm text-gray-500">/ {agentMetrics.length}</span>
              </div>
              <Progress value={(activeAgents / Math.max(agentMetrics.length, 1)) * 100} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Security Alerts</CardTitle>
                <AlertTriangle className={`w-5 h-5 ${criticalAlerts > 0 ? 'text-red-600' : 'text-yellow-600'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <span className={`text-2xl font-bold ${criticalAlerts > 0 ? 'text-red-600' : ''}`}>
                  {criticalAlerts}
                </span>
                <span className="text-sm text-gray-500">critical</span>
              </div>
              <div className="text-xs text-gray-600 mt-2">
                {securityAlerts.filter(a => !a.resolved).length} unresolved total
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Suspicious Agents</CardTitle>
                <Shield className={`w-5 h-5 ${suspiciousAgents > 0 ? 'text-orange-600' : 'text-green-600'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <span className={`text-2xl font-bold ${suspiciousAgents > 0 ? 'text-orange-600' : ''}`}>
                  {suspiciousAgents}
                </span>
                <span className="text-sm text-gray-500">flagged</span>
              </div>
              <div className="text-xs text-gray-600 mt-2">
                Behavior score &lt; 70
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Live Activity Stream */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="h-[600px]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                    Live Activity Stream
                  </CardTitle>
                  <Badge variant={isPaused ? "secondary" : "default"}>
                    {isPaused ? 'Paused' : 'Live'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[500px] overflow-y-auto" ref={activityContainerRef}>
                  <div className="space-y-2 p-4">
                    {liveActivities.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Waiting for activity...</p>
                      </div>
                    ) : (
                      liveActivities.map((activity) => (
                        <div 
                          key={activity.id}
                          className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                        >
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            activity.status === 'success' ? 'bg-green-500' : 
                            activity.status === 'failure' ? 'bg-red-500' : 'bg-yellow-500'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-sm">{activity.agentId}</span>
                              <Badge variant="outline" className={`text-xs ${getRiskColor(activity.risk)}`}>
                                {activity.risk} risk
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {new Date(activity.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mt-1">{activity.action}</p>
                            {activity.data && (
                              <pre className="text-xs text-gray-500 mt-1 truncate">
                                {JSON.stringify(activity.data, null, 2).substring(0, 100)}...
                              </pre>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Security Alerts Panel */}
          <div className="space-y-4">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-red-500" />
                  Security Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[500px] overflow-y-auto">
                  <div className="space-y-2 p-4">
                    {securityAlerts.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No security alerts</p>
                      </div>
                    ) : (
                      securityAlerts.map((alert) => (
                        <Alert key={alert.id} className="border-l-4" style={{
                          borderLeftColor: alert.severity === 'critical' ? '#dc2626' :
                                         alert.severity === 'high' ? '#ea580c' :
                                         alert.severity === 'medium' ? '#ca8a04' : '#2563eb'
                        }}>
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle className="text-sm">
                            <Badge className={`mr-2 ${getSeverityColor(alert.severity)}`}>
                              {alert.severity}
                            </Badge>
                            {alert.type.replace('_', ' ').toUpperCase()}
                          </AlertTitle>
                          <AlertDescription className="text-xs mt-2">
                            <div className="space-y-1">
                              <div>Agent: {alert.agentId}</div>
                              <div>{alert.message}</div>
                              <div className="text-gray-500">
                                {new Date(alert.timestamp).toLocaleString()}
                              </div>
                            </div>
                          </AlertDescription>
                        </Alert>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Activity Rate Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={activityChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="rate" stroke="#3b82f6" fill="#93bbfc" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Agent Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={agentStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {agentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Agent Metrics Table */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Agent Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Agent ID</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-left py-2">Req/Min</th>
                    <th className="text-left py-2">Avg Response</th>
                    <th className="text-left py-2">Error Rate</th>
                    <th className="text-left py-2">Behavior Score</th>
                    <th className="text-left py-2">Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {agentMetrics.map((metric) => (
                    <tr key={metric.agentId} className="border-b hover:bg-gray-50">
                      <td className="py-2 font-medium">{metric.agentId}</td>
                      <td className="py-2">
                        <Badge variant={metric.status === 'active' ? 'default' : 
                                       metric.status === 'error' ? 'destructive' : 'secondary'}>
                          {metric.status}
                        </Badge>
                      </td>
                      <td className="py-2">{metric.requestsPerMinute}</td>
                      <td className="py-2">{metric.avgResponseTime}ms</td>
                      <td className="py-2">
                        <span className={metric.errorRate > 5 ? 'text-red-600' : ''}>
                          {metric.errorRate}%
                        </span>
                      </td>
                      <td className="py-2">
                        <div className="flex items-center space-x-2">
                          <Progress value={metric.behaviorScore} className="w-20" />
                          <span className={metric.behaviorScore < 70 ? 'text-orange-600 font-medium' : ''}>
                            {metric.behaviorScore}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 text-gray-500">
                        {new Date(metric.lastActive).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
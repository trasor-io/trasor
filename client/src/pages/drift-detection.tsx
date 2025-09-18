import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  RefreshCw,
  BarChart3,
  Clock,
  Zap,
  Target,
  GitBranch
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from 'recharts';

interface DriftAlert {
  id: string;
  agentId: string;
  timestamp: string;
  severity: "low" | "medium" | "high" | "critical";
  type: string;
  description: string;
  driftScore: number;
  affectedActions: string[];
  status: "active" | "resolved" | "investigating";
}

interface AgentBehavior {
  agentId: string;
  baselineActions: number;
  currentActions: number;
  driftPercentage: number;
  anomalyCount: number;
  lastAnalysis: string;
  behaviorTrend: "stable" | "drifting" | "recovering";
  patterns: {
    time: string;
    expected: number;
    actual: number;
    drift: number;
  }[];
}

export default function BehavioralDriftDetection() {
  const [selectedAgent, setSelectedAgent] = useState<string>("all");
  const [timeRange, setTimeRange] = useState("24h");

  // Fetch drift detection data
  const { data: driftData, isLoading, refetch } = useQuery({
    queryKey: ['/v1/drift-detection', selectedAgent, timeRange],
    queryFn: async () => {
      // Mock data for behavioral drift detection
      const now = Date.now();
      const hours = timeRange === "24h" ? 24 : timeRange === "7d" ? 168 : 720;
      
      return {
        alerts: [
          {
            id: "drift_001",
            agentId: "agent_alpha",
            timestamp: new Date(now - 3600000).toISOString(),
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
            timestamp: new Date(now - 7200000).toISOString(),
            severity: "medium",
            type: "New Action Type",
            description: "Agent started performing actions not seen in training",
            driftScore: 45,
            affectedActions: ["api_call_external", "file_delete"],
            status: "investigating"
          },
          {
            id: "drift_003",
            agentId: "agent_gamma",
            timestamp: new Date(now - 14400000).toISOString(),
            severity: "low",
            type: "Frequency Change",
            description: "Slight increase in API call frequency detected",
            driftScore: 23,
            affectedActions: ["api_call"],
            status: "resolved"
          },
          {
            id: "drift_004",
            agentId: "agent_alpha",
            timestamp: new Date(now - 21600000).toISOString(),
            severity: "critical",
            type: "Security Pattern",
            description: "Unusual access pattern to sensitive resources detected",
            driftScore: 92,
            affectedActions: ["auth_bypass", "admin_access"],
            status: "active"
          }
        ] as DriftAlert[],
        behaviors: [
          {
            agentId: "agent_alpha",
            baselineActions: 1200,
            currentActions: 1850,
            driftPercentage: 54.2,
            anomalyCount: 12,
            lastAnalysis: new Date().toISOString(),
            behaviorTrend: "drifting",
            patterns: Array.from({ length: 24 }, (_, i) => ({
              time: `${i}:00`,
              expected: 50 + Math.random() * 20,
              actual: 50 + Math.random() * 40 + (i > 12 ? 30 : 0),
              drift: Math.random() * 30 + (i > 12 ? 20 : 0)
            }))
          },
          {
            agentId: "agent_beta",
            baselineActions: 890,
            currentActions: 920,
            driftPercentage: 3.4,
            anomalyCount: 2,
            lastAnalysis: new Date().toISOString(),
            behaviorTrend: "stable",
            patterns: Array.from({ length: 24 }, (_, i) => ({
              time: `${i}:00`,
              expected: 35 + Math.random() * 10,
              actual: 35 + Math.random() * 12,
              drift: Math.random() * 5
            }))
          },
          {
            agentId: "agent_gamma",
            baselineActions: 567,
            currentActions: 498,
            driftPercentage: -12.2,
            anomalyCount: 1,
            lastAnalysis: new Date().toISOString(),
            behaviorTrend: "recovering",
            patterns: Array.from({ length: 24 }, (_, i) => ({
              time: `${i}:00`,
              expected: 25 + Math.random() * 8,
              actual: 20 + Math.random() * 10,
              drift: Math.random() * 8
            }))
          }
        ] as AgentBehavior[],
        stats: {
          totalAgentsMonitored: 15,
          agentsWithDrift: 3,
          activeAlerts: 2,
          averageDriftScore: 34.5,
          criticalAlerts: 1
        }
      };
    }
  });

  const alerts = driftData?.alerts || [];
  const behaviors = driftData?.behaviors || [];
  const stats = driftData?.stats;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-blue-600 bg-blue-50";
      case "medium": return "text-yellow-600 bg-yellow-50";
      case "high": return "text-orange-600 bg-orange-50";
      case "critical": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "drifting": return <TrendingUp className="w-4 h-4 text-red-600" />;
      case "recovering": return <TrendingDown className="w-4 h-4 text-green-600" />;
      default: return <Activity className="w-4 h-4 text-blue-600" />;
    }
  };

  const selectedBehavior = behaviors.find(b => b.agentId === selectedAgent) || behaviors[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">
            Behavioral Drift Detection
          </h1>
          <p className="text-neutral-600">
            Monitor AI agents for behavioral anomalies and security pattern deviations
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="px-3 py-2 border rounded-lg"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Critical Alert */}
      {stats?.criticalAlerts > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <AlertDescription className="text-neutral-700">
            <strong>Critical Security Alert:</strong> {stats.criticalAlerts} agent{stats.criticalAlerts > 1 ? 's' : ''} showing 
            severe behavioral drift. Immediate investigation recommended.
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Agents Monitored
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-neutral-900">
              {stats?.totalAgentsMonitored || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Active monitoring
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Drift Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${stats?.agentsWithDrift > 0 ? 'text-orange-600' : 'text-green-600'}`}>
              {stats?.agentsWithDrift || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Agents with anomalies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${stats?.activeAlerts > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {stats?.activeAlerts || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Requiring attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Avg. Drift Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-neutral-900">
                {stats?.averageDriftScore?.toFixed(1) || 0}%
              </p>
              <Progress value={stats?.averageDriftScore || 0} className="w-16 h-2" />
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Deviation from baseline
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${stats?.criticalAlerts > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {stats?.criticalAlerts || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              High severity issues
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="alerts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
          <TabsTrigger value="patterns">Behavior Patterns</TabsTrigger>
          <TabsTrigger value="analysis">Drift Analysis</TabsTrigger>
        </TabsList>

        {/* Active Alerts Tab */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle>Behavioral Drift Alerts</CardTitle>
              <CardDescription>
                Real-time alerts when agents deviate from established behavioral patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map(alert => (
                  <div key={alert.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getSeverityColor(alert.severity)}>
                            {alert.severity === "critical" && <AlertTriangle className="w-3 h-3 mr-1" />}
                            {alert.severity}
                          </Badge>
                          <Badge variant="outline">
                            {alert.type}
                          </Badge>
                          <Badge variant={alert.status === "active" ? "destructive" : alert.status === "investigating" ? "secondary" : "outline"}>
                            {alert.status}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-neutral-900 mb-1">{alert.description}</h4>
                        <div className="flex items-center gap-4 text-sm text-neutral-600">
                          <span>Agent: <strong>{alert.agentId}</strong></span>
                          <span>Drift Score: <strong className="text-orange-600">{alert.driftScore}%</strong></span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(alert.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Investigate
                        </Button>
                        {alert.status === "active" && (
                          <Button size="sm" variant="destructive">
                            Block Agent
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded p-3">
                      <span className="text-sm text-neutral-600">Affected Actions: </span>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {alert.affectedActions.map(action => (
                          <Badge key={action} variant="secondary" className="text-xs">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Behavior Patterns Tab */}
        <TabsContent value="patterns">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Agent Behavior Patterns</CardTitle>
                  <CardDescription>
                    Compare current behavior against established baselines
                  </CardDescription>
                </div>
                <select
                  className="px-3 py-2 border rounded-lg"
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                >
                  <option value="all">All Agents</option>
                  {behaviors.map(b => (
                    <option key={b.agentId} value={b.agentId}>{b.agentId}</option>
                  ))}
                </select>
              </div>
            </CardHeader>
            <CardContent>
              {selectedBehavior && (
                <div className="space-y-6">
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-neutral-600 mb-1">Baseline Actions</p>
                      <p className="text-xl font-bold">{selectedBehavior.baselineActions}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-neutral-600 mb-1">Current Actions</p>
                      <p className="text-xl font-bold">{selectedBehavior.currentActions}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-neutral-600 mb-1">Drift Percentage</p>
                      <p className={`text-xl font-bold ${Math.abs(selectedBehavior.driftPercentage) > 20 ? 'text-red-600' : 'text-green-600'}`}>
                        {selectedBehavior.driftPercentage > 0 ? '+' : ''}{selectedBehavior.driftPercentage.toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-neutral-600 mb-1">Trend</p>
                      <div className="flex items-center justify-center gap-1">
                        {getTrendIcon(selectedBehavior.behaviorTrend)}
                        <span className="text-sm font-medium">{selectedBehavior.behaviorTrend}</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={selectedBehavior.patterns}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area 
                          type="monotone" 
                          dataKey="expected" 
                          stroke="#10b981" 
                          fill="#10b98133" 
                          name="Expected Behavior"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="actual" 
                          stroke="#ef4444" 
                          fill="#ef444433" 
                          name="Actual Behavior"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Drift Analysis Tab */}
        <TabsContent value="analysis">
          <Card>
            <CardHeader>
              <CardTitle>Drift Analysis</CardTitle>
              <CardDescription>
                Deep analysis of behavioral changes and anomaly detection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <Alert>
                  <Info className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Behavioral Safety Monitoring:</strong> Our AI continuously analyzes agent patterns to detect 
                    drift, anomalies, and potential security issues before they impact your systems.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Drift Score Distribution */}
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-3">Drift Score Distribution</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={behaviors.map(b => ({ 
                          agent: b.agentId.replace('agent_', ''), 
                          drift: Math.abs(b.driftPercentage) 
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="agent" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="drift" fill="#f59e0b" />
                          <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Anomaly Timeline */}
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-3">Anomaly Timeline</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={Array.from({ length: 7 }, (_, i) => ({
                          day: `Day ${i + 1}`,
                          anomalies: Math.floor(Math.random() * 10) + (i === 6 ? 8 : 0)
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Line 
                            type="monotone" 
                            dataKey="anomalies" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Common Drift Patterns */}
                <div>
                  <h4 className="font-medium text-neutral-900 mb-3">Common Drift Patterns Detected</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-orange-600" />
                        <span className="font-medium">Frequency Drift</span>
                      </div>
                      <p className="text-sm text-neutral-600">
                        Agents performing actions at unusual rates compared to baseline
                      </p>
                      <Progress value={65} className="mt-2" />
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <GitBranch className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Pattern Deviation</span>
                      </div>
                      <p className="text-sm text-neutral-600">
                        New action sequences not observed during training period
                      </p>
                      <Progress value={42} className="mt-2" />
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4 text-red-600" />
                        <span className="font-medium">Target Shift</span>
                      </div>
                      <p className="text-sm text-neutral-600">
                        Agents accessing different resources than historically normal
                      </p>
                      <Progress value={28} className="mt-2" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
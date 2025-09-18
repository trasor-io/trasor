import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  FileText, 
  BarChart3, 
  Clock,
  TrendingUp,
  Download,
  RefreshCw,
  Info
} from "lucide-react";

interface ISOControl {
  id: string;
  category: string;
  control: string;
  description: string;
  status: "compliant" | "partial" | "non-compliant" | "not-applicable";
  evidence: number;
  lastUpdated: string;
}

interface ComplianceMetrics {
  overallScore: number;
  controlsCovered: number;
  totalControls: number;
  criticalGaps: number;
  lastAssessment: string;
  trend: "improving" | "stable" | "declining";
}

export default function ISOComplianceDashboard() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Fetch compliance data
  const { data: complianceData, isLoading: complianceLoading, refetch: refetchCompliance } = useQuery({
    queryKey: ['/v1/compliance/iso42001'],
    queryFn: async () => {
      // Mock data for ISO 42001 controls
      return {
        metrics: {
          overallScore: 78,
          controlsCovered: 42,
          totalControls: 54,
          criticalGaps: 3,
          lastAssessment: new Date().toISOString(),
          trend: "improving"
        },
        controls: [
          // Context of the Organization
          {
            id: "4.1",
            category: "Context",
            control: "Understanding the organization and its context",
            description: "AI system context, stakeholders, and objectives documented",
            status: "compliant",
            evidence: 156,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "4.2",
            category: "Context",
            control: "Understanding needs and expectations",
            description: "Stakeholder requirements for AI systems identified",
            status: "compliant",
            evidence: 89,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "4.3",
            category: "Context",
            control: "Scope of AI management system",
            description: "AI management system boundaries defined",
            status: "partial",
            evidence: 45,
            lastUpdated: new Date().toISOString()
          },
          // Leadership
          {
            id: "5.1",
            category: "Leadership",
            control: "Leadership and commitment",
            description: "Top management demonstrates AI governance commitment",
            status: "compliant",
            evidence: 78,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "5.2",
            category: "Leadership",
            control: "AI policy",
            description: "AI ethics and governance policy established",
            status: "compliant",
            evidence: 23,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "5.3",
            category: "Leadership",
            control: "Organizational roles and responsibilities",
            description: "AI governance roles clearly defined",
            status: "partial",
            evidence: 67,
            lastUpdated: new Date().toISOString()
          },
          // Planning
          {
            id: "6.1",
            category: "Planning",
            control: "Actions to address risks and opportunities",
            description: "AI risk assessment and mitigation strategies",
            status: "compliant",
            evidence: 234,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "6.2",
            category: "Planning",
            control: "AI objectives and planning",
            description: "Measurable AI objectives established",
            status: "compliant",
            evidence: 112,
            lastUpdated: new Date().toISOString()
          },
          // Support
          {
            id: "7.1",
            category: "Support",
            control: "Resources",
            description: "Adequate resources for AI management",
            status: "compliant",
            evidence: 198,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.2",
            category: "Support",
            control: "Competence",
            description: "AI team competency requirements met",
            status: "partial",
            evidence: 76,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.3",
            category: "Support",
            control: "Awareness",
            description: "AI awareness training conducted",
            status: "non-compliant",
            evidence: 12,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.4",
            category: "Support",
            control: "Communication",
            description: "AI governance communication established",
            status: "compliant",
            evidence: 145,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "7.5",
            category: "Support",
            control: "Documented information",
            description: "AI documentation maintained",
            status: "compliant",
            evidence: 267,
            lastUpdated: new Date().toISOString()
          },
          // Operation
          {
            id: "8.1",
            category: "Operation",
            control: "Operational planning and control",
            description: "AI lifecycle processes controlled",
            status: "compliant",
            evidence: 342,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.2",
            category: "Operation",
            control: "AI system design and development",
            description: "Responsible AI design principles applied",
            status: "compliant",
            evidence: 189,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.3",
            category: "Operation",
            control: "Data management",
            description: "AI training data governance",
            status: "partial",
            evidence: 98,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.4",
            category: "Operation",
            control: "AI system verification and validation",
            description: "AI model testing and validation",
            status: "compliant",
            evidence: 276,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.5",
            category: "Operation",
            control: "AI system deployment",
            description: "Controlled AI deployment process",
            status: "compliant",
            evidence: 156,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "8.6",
            category: "Operation",
            control: "AI system operation and maintenance",
            description: "AI monitoring and maintenance procedures",
            status: "compliant",
            evidence: 423,
            lastUpdated: new Date().toISOString()
          },
          // Performance Evaluation
          {
            id: "9.1",
            category: "Performance",
            control: "Monitoring, measurement and evaluation",
            description: "AI performance metrics tracked",
            status: "compliant",
            evidence: 567,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "9.2",
            category: "Performance",
            control: "Internal audit",
            description: "AI management system audits conducted",
            status: "partial",
            evidence: 34,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "9.3",
            category: "Performance",
            control: "Management review",
            description: "Regular AI governance reviews",
            status: "non-compliant",
            evidence: 8,
            lastUpdated: new Date().toISOString()
          },
          // Improvement
          {
            id: "10.1",
            category: "Improvement",
            control: "Nonconformity and corrective action",
            description: "AI incident management process",
            status: "compliant",
            evidence: 234,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "10.2",
            category: "Improvement",
            control: "Continual improvement",
            description: "AI system improvement processes",
            status: "partial",
            evidence: 123,
            lastUpdated: new Date().toISOString()
          },
          {
            id: "10.3",
            category: "Improvement",
            control: "Opportunities for improvement",
            description: "AI innovation and optimization",
            status: "non-compliant",
            evidence: 19,
            lastUpdated: new Date().toISOString()
          }
        ] as ISOControl[]
      };
    }
  });

  const metrics = complianceData?.metrics as ComplianceMetrics;
  const controls = complianceData?.controls as ISOControl[] || [];

  // Filter controls by category
  const filteredControls = selectedCategory === "all" 
    ? controls 
    : controls.filter(c => c.category.toLowerCase() === selectedCategory);

  // Calculate category scores
  const categoryScores = controls.reduce((acc, control) => {
    if (!acc[control.category]) {
      acc[control.category] = { compliant: 0, partial: 0, nonCompliant: 0, total: 0 };
    }
    acc[control.category].total++;
    if (control.status === "compliant") acc[control.category].compliant++;
    else if (control.status === "partial") acc[control.category].partial++;
    else if (control.status === "non-compliant") acc[control.category].nonCompliant++;
    return acc;
  }, {} as Record<string, any>);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "compliant": return "text-green-600 bg-green-50";
      case "partial": return "text-yellow-600 bg-yellow-50";
      case "non-compliant": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "compliant": return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "partial": return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case "non-compliant": return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">
            ISO 42001 Compliance Dashboard
          </h1>
          <p className="text-neutral-600">
            Track your AI management system compliance with ISO/IEC 42001:2023 standards
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetchCompliance()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Compliance Alert */}
      {metrics?.criticalGaps > 0 && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="w-4 h-4 text-yellow-600" />
          <AlertDescription className="text-neutral-700">
            <strong>Action Required:</strong> {metrics.criticalGaps} critical compliance gaps detected. 
            Review non-compliant controls below and implement corrective actions.
          </AlertDescription>
        </Alert>
      )}

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Overall Compliance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-neutral-900">
                  {metrics?.overallScore || 0}%
                </p>
                <Progress value={metrics?.overallScore || 0} className="w-24 h-2 mt-2" />
              </div>
              {metrics?.trend === "improving" && (
                <TrendingUp className="w-5 h-5 text-green-600" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Controls Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-neutral-900">
              {metrics?.controlsCovered || 0}/{metrics?.totalControls || 0}
            </p>
            <p className="text-sm text-neutral-600 mt-1">
              Controls implemented
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Critical Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${metrics?.criticalGaps > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {metrics?.criticalGaps || 0}
            </p>
            <p className="text-sm text-neutral-600 mt-1">
              Require immediate action
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Last Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-neutral-400" />
              <p className="text-sm text-neutral-700">
                {metrics?.lastAssessment ? new Date(metrics.lastAssessment).toLocaleDateString() : 'Never'}
              </p>
            </div>
            <Badge variant="outline" className="mt-2">
              Auto-tracked
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance by Category</CardTitle>
          <CardDescription>
            ISO 42001 control categories and their compliance status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(categoryScores).map(([category, scores]) => {
              const percentage = Math.round((scores.compliant / scores.total) * 100);
              return (
                <div key={category} className="text-center">
                  <div className="text-sm font-medium text-neutral-600 mb-2">{category}</div>
                  <div className="relative w-16 h-16 mx-auto mb-2">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        className="text-gray-200"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${percentage * 1.76} 176`}
                        className={percentage >= 80 ? "text-green-600" : percentage >= 60 ? "text-yellow-600" : "text-red-600"}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold">{percentage}%</span>
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500">
                    {scores.compliant}/{scores.total} compliant
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Controls Details */}
      <Card>
        <CardHeader>
          <CardTitle>Control Requirements</CardTitle>
          <CardDescription>
            Detailed ISO 42001 control status with evidence from audit logs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Controls</TabsTrigger>
              <TabsTrigger value="context">Context</TabsTrigger>
              <TabsTrigger value="leadership">Leadership</TabsTrigger>
              <TabsTrigger value="planning">Planning</TabsTrigger>
              <TabsTrigger value="support">Support</TabsTrigger>
              <TabsTrigger value="operation">Operation</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="improvement">Improvement</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedCategory} className="space-y-3">
              {filteredControls.map(control => (
                <div key={control.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-neutral-500">
                          {control.id}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {control.category}
                        </Badge>
                        <Badge className={getStatusColor(control.status)}>
                          {getStatusIcon(control.status)}
                          <span className="ml-1">{control.status.replace("-", " ")}</span>
                        </Badge>
                      </div>
                      <h4 className="font-medium text-neutral-900">{control.control}</h4>
                      <p className="text-sm text-neutral-600 mt-1">{control.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t">
                    <div className="flex items-center gap-4 text-sm text-neutral-500">
                      <div className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        <span>{control.evidence} audit logs</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Updated {new Date(control.lastUpdated).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View Evidence
                    </Button>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Compliance Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Actions</CardTitle>
          <CardDescription>
            Priority actions to improve ISO 42001 compliance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {controls
              .filter(c => c.status === "non-compliant")
              .slice(0, 3)
              .map(control => (
                <Alert key={control.id} className="border-red-200 bg-red-50">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription>
                    <strong>{control.control}:</strong> {control.description}
                    <br />
                    <span className="text-sm text-neutral-600">
                      Only {control.evidence} supporting audit logs found. Implement logging for this control area.
                    </span>
                  </AlertDescription>
                </Alert>
              ))}
            {controls
              .filter(c => c.status === "partial")
              .slice(0, 2)
              .map(control => (
                <Alert key={control.id} className="border-yellow-200 bg-yellow-50">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <AlertDescription>
                    <strong>{control.control}:</strong> Partially compliant with {control.evidence} audit logs.
                    Increase coverage for full compliance.
                  </AlertDescription>
                </Alert>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
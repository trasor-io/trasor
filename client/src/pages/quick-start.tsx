import { ArrowLeft, CheckCircle, Code, Eye, FileText, Settings, Shield, Zap, AlertTriangle, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function QuickStart() {
  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900">Quick Start Guide</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Welcome to Trasor.io — AI Agent Security & Governance Platform
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="space-y-8">
          {/* What is Trasor.io */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                What is Trasor.io?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-neutral-700">
                Trasor.io helps you:
              </p>
              <ul className="space-y-2 ml-4">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>Track, verify and prove what your AI agents do</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>Detect prompt injections and security threats in real-time</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>Log every important action securely and immutably</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>Monitor agent behavior with advanced threat detection</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>Ensure transparency and auditability for your AI systems</span>
                </li>
              </ul>
              <div className="bg-accent/10 p-4 rounded-lg border border-accent/20">
                <p className="text-sm text-neutral-700">
                  <strong>In plain English:</strong> When your AI agents or apps act on your behalf — Trasor.io protects them from attacks, monitors their behavior, and gives you a secure record you can trust, review and share. It's comprehensive security and governance for the AI era.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* What can I do with it */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                What can I do with it?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  For casual users:
                </h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Use the <a href="/dashboard" title="Trasor.io Dashboard - Access your audit trail analytics" className="text-primary hover:text-primary/80 underline">web dashboard</a> to view logs in real time</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Monitor <a href="/observability" title="Real-Time Agent Observability" className="text-primary hover:text-primary/80 underline">real-time security alerts</a> and threat detection</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Search and filter logs by agent, action, or time</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Check chain integrity to ensure logs have not been tampered with</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Export your logs if you need a report</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  For developers and teams:
                </h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>API-first:</strong> Easily integrate Trasor.io into your apps, bots, or workflows</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>SDKs available:</strong> Python SDK ready out-of-the-box; Node.js and others coming soon</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>Minimal setup:</strong> Most integrations take less than 10 minutes</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Role-Based Access Control */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                Role-Based Access Control (RBAC)
                <Badge className="ml-2 bg-purple-100 text-purple-700">ENTERPRISE</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">
                  Manage Agent Permissions
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Control what actions your AI agents can perform with enterprise-grade access controls:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Assign roles like Reader, Writer, Executor, or Admin to agents</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Define custom permissions for specific actions and resources</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Choose enforcement modes: monitor, block, or alert & block</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Track and analyze permission violations in real-time</span>
                  </li>
                </ul>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-sm text-neutral-700">
                  <strong>How it works:</strong> Every agent action is checked against their assigned role. Unauthorized actions can be logged, blocked, or trigger alerts based on your security requirements. Access the RBAC dashboard to manage roles and monitor violations.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ISO 42001 Compliance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                ISO 42001 Compliance Dashboard
                <Badge className="ml-2 bg-blue-100 text-blue-700">NEW</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">
                  AI Management System Standards
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Track your compliance with ISO/IEC 42001:2023, the world's first AI management system standard:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Automated mapping of audit logs to 26 ISO control requirements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Real-time compliance scoring and gap analysis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Evidence collection from your existing audit trails</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Export compliance reports for auditors and stakeholders</span>
                  </li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-neutral-700">
                  <strong>Perfect for enterprises:</strong> As organizations adopt ISO 42001 standards, Trasor automatically tracks your AI governance maturity across Context, Leadership, Planning, Support, Operation, Performance, and Improvement categories.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Zero-Knowledge Proofs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                Zero-Knowledge Audit Proofs
                <Badge className="ml-2 bg-indigo-100 text-indigo-700">ADVANCED</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">
                  Privacy-Preserving Verification
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Prove audit log integrity to third parties without revealing sensitive business logic:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Generate cryptographic proofs using Merkle trees</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Allow auditors to verify without accessing log content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Perfect for finance and healthcare compliance</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Export proofs for regulatory submissions</span>
                  </li>
                </ul>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-sm text-neutral-700">
                  <strong>Use case:</strong> Share proof of complete audit trails with regulators or partners while keeping your proprietary business logic and sensitive data completely private.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Behavioral Drift Detection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-600" />
                Behavioral Drift Detection
                <Badge className="ml-2 bg-cyan-100 text-cyan-700">AI SAFETY</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">
                  Autonomous System Monitoring
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Detect when AI agents start behaving outside normal patterns:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Establish behavioral baselines for each agent</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Real-time anomaly detection and alerting</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Identify security threats and agent drift</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Automatic agent blocking for critical deviations</span>
                  </li>
                </ul>
              </div>

              <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                <p className="text-sm text-neutral-700">
                  <strong>Critical for safety:</strong> Our AI continuously analyzes agent patterns to detect drift before it impacts your systems. Get alerts when agents exhibit unusual behavior, access unexpected resources, or deviate from established patterns.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Security Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Security & Threat Detection Features
                <Badge className="ml-2 bg-red-100 text-red-700">NEW</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Prompt Injection Detection
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Automatically scans all audit logs for 20+ attack patterns:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Detects jailbreak attempts and system prompt leaks</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Identifies command injections and data exfiltration attempts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Behavioral anomaly detection with confidence scoring</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Real-time pattern analysis across all agent activities</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Real-Time Security Alerts
                </h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Get instant notifications when threats are detected:
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Severity-based alert prioritization (low, medium, high, critical)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Dashboard integration with live monitoring</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>Automated response workflows for critical threats</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>WebSocket integration for &lt;100ms detection speed</span>
                  </li>
                </ul>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm text-neutral-700">
                  <strong>How it works:</strong> Every audit log submitted to Trasor is automatically analyzed for security threats. Our detection engine uses pattern matching, behavioral analysis, and machine learning to identify potential attacks in real-time, giving you immediate visibility into security risks.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* How it works technically */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                How it works technically
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">1. SDKs</h3>
                <p className="text-sm text-neutral-600 mb-3">
                  SDK = Software Development Kit. We provide a ready-made library for Python (and more soon) so you can easily send logs from your app.
                </p>
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-sm font-medium mb-2">Example Python usage:</p>
                  <pre className="text-sm overflow-x-auto text-neutral-700 whitespace-pre-wrap break-all">
{`from trasorio import TrasorClient

client = TrasorClient(api_key='your-api-key')

client.log_event(
    agent_name='my-agent',
    action='file_upload',
    inputs={'filename': 'report.pdf'},
    outputs={'status': 'success'},
    metadata={'workflow_id': 'abc123'}
)`}
                  </pre>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">2. API Endpoints</h3>
                <p className="text-sm text-neutral-600 mb-3">
                  Even without SDKs, you can call our API directly:
                </p>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="bg-accent/10 text-accent flex-shrink-0">POST</Badge>
                    <code className="text-sm font-mono break-all">/v1/logs</code>
                    <span className="text-sm text-neutral-600">→ Submit a new log</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary flex-shrink-0">GET</Badge>
                    <code className="text-sm font-mono break-all">/v1/logs</code>
                    <span className="text-sm text-neutral-600">→ Fetch logs</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary flex-shrink-0">GET</Badge>
                    <code className="text-sm font-mono break-all">/v1/verify</code>
                    <span className="text-sm text-neutral-600">→ Check hash-chain integrity</span>
                  </div>
                </div>
                <p className="text-sm text-neutral-600 mt-3">
                  All requests authenticate using your API key (you can generate this in your account settings).
                </p>
              </div>
            </CardContent>
          </Card>

          {/* How to get started */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                How to get started
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">1</div>
                  <div>
                    <h4 className="font-medium text-neutral-900">Create your account and generate your API key</h4>
                    <p className="text-sm text-neutral-600">This key identifies you and ensures secure access.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">2</div>
                  <div>
                    <h4 className="font-medium text-neutral-900">Add logs from your workflow</h4>
                    <p className="text-sm text-neutral-600">If you're technical, use our SDK or API directly. If you're not, your developer can add this in minutes.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">3</div>
                  <div>
                    <h4 className="font-medium text-neutral-900">Monitor everything in your dashboard</h4>
                    <p className="text-sm text-neutral-600">Once connected, your audit logs appear in the Trasor.io dashboard automatically.</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <Link href="/settings">
                  <Button className="bg-primary text-white hover:bg-primary/90">
                    <Settings className="w-4 h-4 mr-2" />
                    Generate API Key
                  </Button>
                </Link>
                <Link href="/api-docs">
                  <Button variant="outline">
                    <Code className="w-4 h-4 mr-2" />
                    View API Documentation
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Why this matters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Why this matters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                <p className="text-sm text-neutral-700 mb-2">
                  <strong>If you're deploying AI tools, assistants, or automated workflows:</strong>
                </p>
                <ul className="space-y-1 ml-4 text-sm text-neutral-700">
                  <li>• Trasor.io ensures you can prove what they did and when</li>
                  <li>• Ideal for audits, security reviews, compliance (SOC 2, ISO 27001 readiness), or just internal peace of mind</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Need help */}
          <Card>
            <CardHeader>
              <CardTitle>Need help?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-neutral-700">
                We're here for both technical and non-technical users. If you have questions, feedback, or want help setting up — contact us anytime at{' '}
                <a href="mailto:support@trasor.io" className="text-primary hover:underline">
                  support@trasor.io
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
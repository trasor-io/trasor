import { Code, Shield, Key, Book, Mail, Zap, Construction, Hash, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";

export default function ApiDocs() {
  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900 flex items-center gap-2">
              📖 Trasor.io API Documentation
            </h1>
            <p className="text-lg text-neutral-700 mt-2">
              Record, retrieve, and verify audit logs for your AI agent workflows.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* RBAC Notice */}
        <div className="mb-8 bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-neutral-900 mb-1">New: Role-Based Access Control</h3>
              <p className="text-sm text-neutral-700">
                All audit log submissions now support permission enforcement. Assign roles to agents and control their actions. 
                Visit the <Link href="/rbac" className="text-primary underline">RBAC Dashboard</Link> to configure agent permissions and enforcement modes.
              </p>
            </div>
          </div>
        </div>

        {/* Overview */}
        <div className="mb-8">
          <p className="text-neutral-600">
            Trasor.io provides a developer-first API to create immutable audit trails with hash-chain verification and enterprise-grade access controls. 
            Built for seamless integration with AI frameworks like CrewAI and LangChain, and designed to support 
            SOC 2 / ISO27001 compliance readiness from day one.
          </p>
        </div>

        {/* Base URL */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-3 flex items-center gap-2">
            🔑 Base URL
          </h2>
          <div className="bg-muted rounded-lg p-4">
            <code className="text-sm font-mono block mb-2">https://api.trasor.io/v1</code>
            <p className="text-sm text-neutral-600">
              For local development:
            </p>
            <code className="text-sm font-mono bg-neutral-100 px-2 py-1 rounded">http://localhost:5000/api/v1</code>
          </div>
        </div>

        {/* Authentication */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-3 flex items-center gap-2">
            🔒 Authentication
          </h2>
          <div className="bg-muted rounded-lg p-4">
            <div className="text-sm text-neutral-700 mb-3">
              API key required for all <Badge variant="secondary" className="mx-1">POST</Badge> and authenticated <Badge variant="secondary" className="mx-1">GET</Badge> requests.
              <br />
              Public endpoints (<code className="text-xs bg-neutral-200 px-1 py-0.5 rounded">GET /logs</code>, <code className="text-xs bg-neutral-200 px-1 py-0.5 rounded">GET /verify</code>) do not require authentication.
            </div>
            <div className="bg-white rounded p-3 border border-neutral-200 mb-3">
              <p className="text-xs font-medium text-neutral-600 mb-1">Header format:</p>
              <code className="text-sm font-mono">Authorization: Bearer trasor_live_xxxxxxxxxxxxx</code>
            </div>
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-primary" />
              <p className="text-sm text-neutral-600">
                Get your API key from the <Link href="/settings" className="text-primary underline">Settings</Link> page.
              </p>
            </div>
          </div>
        </div>

        {/* Endpoints */}
        <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          🧩 Endpoints
        </h2>

        <div className="space-y-6">
          {/* POST /logs */}
          <div className="border rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-lg">✅</span>
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">POST</Badge>
              <code className="text-sm font-mono font-semibold">/logs</code>
              <span className="text-sm text-neutral-600">— Create a new audit log entry (single or batch)</span>
              <Badge variant="outline" className="ml-auto">Requires Authentication</Badge>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Request Body (Single Log):</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`{
  "agent_name": "my-agent",           // Required
  "action": "process_data",           // Required
  "inputs": { "data": "example" },    // Optional
  "outputs": { "result": "success" }, // Optional
  "metadata": { "version": "1.0" },   // Optional
  "workflow_id": "wf-123",            // Optional
  "status": "success"                 // Optional
}`}</code></pre>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Request Body (Batch Logs):</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`[
  {
    "agent_name": "validator",
    "action": "validate_input",
    "status": "success"
  },
  {
    "agent_name": "processor",
    "action": "transform_data",
    "inputs": {"count": 100},
    "outputs": {"processed": 95}
  }
]`}</code></pre>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Response (201 Created) - Single:</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`{
  "id": 123,
  "agent_name": "my-agent",
  "action": "process_data",
  "timestamp": "2025-01-15T20:18:00Z",
  "hash": "5d41402abc4b2a76b9719d911017c592",
  "previous_hash": "7d793037a0760186574b0282f2f435e7",
  "verified": true
}`}</code></pre>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Response (201 Created) - Batch:</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`[
  {
    "id": 124,
    "agent_name": "validator",
    "action": "validate_input",
    "timestamp": "2025-01-15T20:18:00Z",
    "hash": "abc123...",
    "verified": true
  },
  {
    "id": 125,
    "agent_name": "processor",
    "action": "transform_data",
    "timestamp": "2025-01-15T20:18:01Z",
    "hash": "def456...",
    "verified": true
  }
]`}</code></pre>
                </div>
              </div>
            </div>
          </div>

          {/* GET /logs */}
          <div className="border rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-lg">✅</span>
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
              <code className="text-sm font-mono font-semibold">/logs</code>
              <span className="text-sm text-neutral-600">— Retrieve audit logs with pagination</span>
              <Badge variant="outline" className="ml-auto">Public</Badge>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">limit</code> (integer) — Default: 50, Max: 100</p>
                  <p className="text-sm"><code className="bg-white px-1 rounded">offset</code> (integer) — Default: 0</p>
                  <p className="text-xs text-neutral-600 mt-2">Note: If limit or offset are omitted, defaults will apply.</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Response (200 OK):</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`{
  "logs": [
    {
      "id": 123,
      "agent_name": "my-agent",
      "action": "process_data",
      "timestamp": "2025-01-15T20:18:00Z",
      "status": "success",
      "workflow_id": "wf-123"
    }
  ],
  "total": 150,
  "limit": 50,
  "offset": 0
}`}</code></pre>
                </div>
              </div>
            </div>
          </div>

          {/* GET /logs/{id} */}
          <div className="border rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-lg">✅</span>
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
              <code className="text-sm font-mono font-semibold">/logs/{`{id}`}</code>
              <span className="text-sm text-neutral-600">— Retrieve a specific audit log by ID</span>
              <Badge variant="outline" className="ml-auto">Public</Badge>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Response (200 OK):</p>
              <div className="bg-muted rounded p-3">
                <pre className="text-sm overflow-x-auto"><code>{`{
  "id": 123,
  "agent_name": "my-agent",
  "action": "process_data",
  "timestamp": "2025-01-15T20:18:00Z",
  "inputs": { "data": "example" },
  "outputs": { "result": "success" },
  "metadata": { "version": "1.0" },
  "workflow_id": "wf-123",
  "status": "success",
  "hash": "5d41402abc4b2a76b9719d911017c592",
  "previous_hash": "7d793037a0760186574b0282f2f435e7",
  "verified": true
}`}</code></pre>
              </div>
            </div>
          </div>

          {/* GET /verify */}
          <div className="border rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-lg">✅</span>
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
              <code className="text-sm font-mono font-semibold">/verify</code>
              <span className="text-sm text-neutral-600">— Verify hash chain integrity</span>
              <Badge variant="outline" className="ml-auto">Public</Badge>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Response (200 OK):</p>
              <div className="bg-muted rounded p-3">
                <pre className="text-sm overflow-x-auto"><code>{`{
  "isValid": true,
  "lastVerifiedHash": "5d41402abc4b2a76b9719d911017c592",
  "totalLogs": 150,
  "errorMessage": null
}`}</code></pre>
              </div>
            </div>
          </div>

          {/* GET /stats */}
          <div className="border rounded-lg p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-lg">✅</span>
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
              <code className="text-sm font-mono font-semibold">/stats</code>
              <span className="text-sm text-neutral-600">— Get account statistics and system health</span>
              <Badge variant="outline" className="ml-auto">Requires Authentication</Badge>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Response (200 OK):</p>
              <div className="bg-muted rounded p-3">
                <pre className="text-sm overflow-x-auto"><code>{`{
  "totalLogs": 150,
  "chainIntegrity": 100,
  "latestHash": "5d41402abc4b2a76b9719d911017c592",
  "genesisHash": "098f6bcd4621d373cade4e832627b4f6"
}`}</code></pre>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Governance Endpoints */}
        <div className="mt-12 mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-600" />
            Security & Governance Endpoints
            <Badge className="bg-purple-100 text-purple-700">NEW</Badge>
          </h2>
          
          <div className="space-y-4">
            {/* Zero-Knowledge Proofs */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/zk-proof/generate</code>
                <span className="text-sm text-neutral-600">— Generate Zero-Knowledge proof</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">agent</code> (string) — Agent name</p>
                  <p className="text-sm"><code className="bg-white px-1 rounded">start</code> (string) — Start date (ISO format)</p>
                  <p className="text-sm"><code className="bg-white px-1 rounded">end</code> (string) — End date (ISO format)</p>
                </div>
              </div>
            </div>

            {/* Drift Alerts */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/drift/alerts</code>
                <span className="text-sm text-neutral-600">— Get behavioral drift alerts</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">agent</code> (string) — Filter by agent</p>
                  <p className="text-sm"><code className="bg-white px-1 rounded">severity</code> (string) — critical, high, medium, low</p>
                </div>
              </div>
            </div>

            {/* RBAC Assignment */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">POST</Badge>
                <code className="text-sm font-mono font-semibold">/agents/{`{agentName}`}/role</code>
                <span className="text-sm text-neutral-600">— Assign RBAC role to agent</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Request Body:</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`{
  "roleId": 2,
  "enforcementMode": "block_violations"
}`}</code></pre>
                </div>
              </div>
            </div>

            {/* RBAC Violations */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/rbac/violations</code>
                <span className="text-sm text-neutral-600">— Get permission violations</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">limit</code> (integer) — Max results (default: 100)</p>
                </div>
              </div>
            </div>

            {/* ISO Compliance */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/iso-compliance/score</code>
                <span className="text-sm text-neutral-600">— Get ISO 42001 compliance score</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Response:</p>
                <div className="bg-muted rounded p-3">
                  <pre className="text-sm overflow-x-auto"><code>{`{
  "overallScore": 78,
  "categories": {
    "context": 85,
    "leadership": 72,
    "planning": 80,
    "support": 75
  }
}`}</code></pre>
                </div>
              </div>
            </div>

            {/* Threat Analysis */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/threat-monitoring/analysis</code>
                <span className="text-sm text-neutral-600">— Get threat analysis</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">range</code> (string) — Time range (1h, 24h, 7d)</p>
                </div>
              </div>
            </div>

            {/* Observability Metrics */}
            <div className="border rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">GET</Badge>
                <code className="text-sm font-mono font-semibold">/observability/metrics</code>
                <span className="text-sm text-neutral-600">— Get real-time metrics</span>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Query Parameters:</p>
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-sm"><code className="bg-white px-1 rounded">agent</code> (string) — Filter by agent</p>
                  <p className="text-sm"><code className="bg-white px-1 rounded">type</code> (string) — performance, errors, activity</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Codes */}
        <div className="mt-12 mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            🔢 Status Codes
          </h2>
          <div className="bg-muted rounded-lg p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-300">
                  <th className="text-left pb-2 font-medium">Code</th>
                  <th className="text-left pb-2 font-medium">Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-neutral-200">
                  <td className="py-2"><code className="bg-white px-1 rounded">200</code></td>
                  <td className="py-2">OK / Success</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-2"><code className="bg-white px-1 rounded">201</code></td>
                  <td className="py-2">Created (POST success)</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-2"><code className="bg-white px-1 rounded">400</code></td>
                  <td className="py-2">Bad Request (invalid input)</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-2"><code className="bg-white px-1 rounded">401</code></td>
                  <td className="py-2">Unauthorized (invalid/missing API key)</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-2"><code className="bg-white px-1 rounded">404</code></td>
                  <td className="py-2">Not Found</td>
                </tr>
                <tr>
                  <td className="py-2"><code className="bg-white px-1 rounded">500</code></td>
                  <td className="py-2">Internal Server Error</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SDK & Tools */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            ⚡️ SDK & Tools
          </h2>
          <div className="space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm font-medium mb-2">✅ Python SDK:</p>
              <code className="text-sm font-mono bg-white px-2 py-1 rounded">pip install trasor-sdk</code>
            </div>
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm font-medium mb-2">✅ Node.js SDK:</p>
              <code className="text-sm font-mono bg-white px-2 py-1 rounded">npm install trasorio-sdk</code>
            </div>
          </div>
        </div>

        {/* Coming Soon */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            🚧 Coming Soon
          </h2>
          <div className="bg-muted rounded-lg p-4">
            <ul className="space-y-2 text-sm text-neutral-700">
              <li>• Enhanced authentication (OAuth 2.0 and service accounts)</li>
              <li>• Compliance reporting for SOC 2, ISO27001, GDPR</li>
              <li>• Webhooks for real-time event streaming</li>
              <li>• Advanced query filters and search</li>
            </ul>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            ❓ Frequently Asked Questions (FAQ)
          </h2>
          <div className="space-y-4">
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🔐 Do I need an API key for all endpoints?</p>
              <p className="text-sm text-neutral-700">
                You need an API key for all write operations (e.g., POST /logs, GET /stats).
                Public endpoints like GET /logs and GET /verify do not require authentication.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">⏱️ What rate limits apply?</p>
              <p className="text-sm text-neutral-700">
                Currently, there are no rate limits during the MVP stage.
                We may introduce fair usage limits as we scale — you'll be notified well in advance.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🕒 What Python versions are supported by the SDK?</p>
              <p className="text-sm text-neutral-700">
                The Python SDK supports Python 3.7 and above, including Python 3.12.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🔄 How do I log events asynchronously?</p>
              <p className="text-sm text-neutral-700">
                The Python SDK supports async workloads using the async_mode parameter.
                See the SDK page's Async Support section for examples.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🖇️ Does Trasor.io work with frameworks like CrewAI or LangChain?</p>
              <p className="text-sm text-neutral-700">
                ✅ Yes — we provide native integration handlers for CrewAI and LangChain out of the box.
                Optional dependencies are documented in the SDK page.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🔎 Can I query logs with filters?</p>
              <p className="text-sm text-neutral-700">
                Basic pagination is supported (limit and offset query params).
                Advanced filters are on our roadmap.
              </p>
            </div>
            
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-900 mb-2">🧑‍💻 Where can I get support or report an issue?</p>
              <p className="text-sm text-neutral-700">
                You can contact us at support@trasor.io anytime.
                Or check our SDK repository on GitHub for open issues and examples.
              </p>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="bg-primary/10 rounded-lg p-6 text-center">
          <p className="text-sm text-neutral-700 mb-2">
            👉 For questions or early adopter support, contact:
          </p>
          <a href="mailto:support@trasor.io" className="text-primary font-medium flex items-center justify-center gap-2 hover:underline">
            <Mail className="w-4 h-4" />
            support@trasor.io
          </a>
        </div>
      </div>
    </div>
  );
}
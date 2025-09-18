import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ExternalLink, Download, Code, Star, Users } from "lucide-react";
import { useEffect } from "react";

export default function SDK() {
  useEffect(() => {
    // Add class to body for page-specific styling
    document.body.classList.add('sdk-page');
    
    // Cleanup on unmount
    return () => {
      document.body.classList.remove('sdk-page');
    };
  }, []);

  return (
    <div className="w-full sdk-content-container">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900">🔧 SDK Overview</h1>
            <p className="text-sm text-neutral-600 mt-1">
              <em>The official SDKs for Trasor.io – audit logs you can trust.</em>
            </p>
            
            {/* SDK Badges */}
            <div className="flex flex-col gap-3 mt-3">
              {/* Python SDK Badges */}
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-1">Python SDK</p>
                <div className="flex flex-wrap gap-2">
                  <img src="https://badge.fury.io/py/trasor-sdk.svg" alt="PyPI version" />
                  <img src="https://img.shields.io/pypi/pyversions/trasor-sdk.svg" alt="Python Support" />
                  <img src="https://img.shields.io/pypi/dm/trasor-sdk" alt="Downloads" />
                  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" />
                  <a href="https://www.crewai.io/" title="CrewAI official website" target="_blank" rel="noopener noreferrer">
                    <img src="https://img.shields.io/badge/framework-CrewAI-blue" alt="Supports CrewAI" />
                  </a>
                  <a href="https://python.langchain.com/" title="LangChain documentation" target="_blank" rel="noopener noreferrer">
                    <img src="https://img.shields.io/badge/framework-LangChain-blue" alt="Supports LangChain" />
                  </a>
                </div>
              </div>
              
              {/* Node.js SDK Badges */}
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-1">Node.js SDK</p>
                <div className="flex flex-wrap gap-2">
                  <img src="https://img.shields.io/npm/v/trasorio-sdk.svg" alt="npm version" />
                  <img src="https://img.shields.io/node/v/trasorio-sdk" alt="Node.js Support" />
                  <img src="https://img.shields.io/npm/dm/trasorio-sdk" alt="Downloads" />
                  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="prose prose-neutral max-w-none">

          {/* Python SDK Installation */}
          <h2 className="text-2xl font-semibold text-neutral-900 mb-4">📦 Python SDK Installation</h2>
          <div className="bg-muted rounded-lg p-4 mb-8 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">pip install trasor-sdk</code></pre>
          </div>
          
          {/* Node.js SDK Installation */}
          <h2 className="text-2xl font-semibold text-neutral-900 mb-4">📦 Node.js SDK Installation</h2>
          <div className="bg-muted rounded-lg p-4 mb-8 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">npm install trasorio-sdk</code></pre>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-medium">Python SDK</span>
                </div>
                <p className="text-2xl font-bold mt-2">v1.1.0</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  <span className="text-sm font-medium">Python 3.7+</span>
                </div>
                <p className="text-2xl font-bold mt-2">Compatible</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Download className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium">Minimal Dependencies</span>
                </div>
                <p className="text-2xl font-bold mt-2">Lightweight</p>
              </CardContent>
            </Card>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">🚀 Python SDK Quick Start</h2>
          <div className="bg-muted rounded-lg p-4 mb-8 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">{`from trasor import TrasorClient

# Initialize client with your API key
client = TrasorClient(api_key="trasor_live_xxxxxxxxxxxxx")

# Log an AI agent event
response = client.log_event(
    agent_name="data_processor",
    action="process_customer_data", 
    inputs={"customer_id": "cust_123", "data_type": "profile"},
    outputs={"status": "processed", "record_count": 1},
    metadata={"processing_time": "1.2s"},
    workflow_id="workflow_456",
    status="success"
)

print(f"Audit log created: {response['id']}")
print(f"Hash: {response['hash']}")`}</code></pre>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mb-4">🚀 Node.js SDK Quick Start</h2>
          <div className="bg-muted rounded-lg p-4 mb-8 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">{`const { TrasorClient } = require('trasorio-sdk');

const client = new TrasorClient({ apiKey: 'trasor_live_xxxxxxxxxxxxx' });

const response = await client.logEvent({
  agentName: 'data_processor',
  action: 'process_customer_data',
  inputs: { customer_id: 'cust_123', data_type: 'profile' },
  outputs: { status: 'processed', record_count: 1 },
  metadata: { processing_time: '1.2s' },
  workflowId: 'workflow_456',
  status: 'success'
});

console.log('Audit log created:', response.id);
console.log('Hash:', response.hash);`}</code></pre>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">🤖 Framework Integrations</h2>
          
          <h3 className="text-lg font-semibold text-neutral-900 mb-3">CrewAI Integration</h3>
          <div className="bg-muted rounded-lg p-4 mb-6 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">{`from trasor import TrasorClient
from trasor.integrations.crewai import TrasorCrewAIHandler
from crewai import Agent, Task, Crew

# Initialize Trasor.io
client = TrasorClient(api_key="trasor_live_xxx")
handler = TrasorCrewAIHandler(client, workflow_id="research-001")

# Create agents with automatic logging
researcher = Agent(
    role="Researcher",
    goal="Research AI trends",
    callbacks=[handler]
)

# All actions are automatically logged
task = Task(
    description="Research GPT-4 capabilities",
    agent=researcher,
    callbacks=[handler]
)`}</code></pre>
          </div>

          <h3 className="text-lg font-semibold text-neutral-900 mb-3">LangChain Integration</h3>
          <div className="bg-muted rounded-lg p-4 mb-8 overflow-x-auto">
            <pre className="text-sm"><code className="text-[#d9dadb]">{`from trasor import TrasorClient
from trasor.integrations.langchain import TrasorLangChainHandler
from langchain.chains import LLMChain
from langchain.llms import OpenAI

# Initialize Trasor.io
client = TrasorClient(api_key="trasor_live_xxx")
handler = TrasorLangChainHandler(client, workflow_id="qa-001")

# Create LLM with logging
llm = OpenAI(callbacks=[handler])
chain = LLMChain(llm=llm, prompt=prompt, callbacks=[handler])

# All executions are automatically logged
result = chain.run("What is artificial intelligence?")`}</code></pre>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">🔑 API References</h2>
          
          <h3 className="text-xl font-semibold text-neutral-900 mb-4">Python SDK</h3>
          
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3 break-words">TrasorClient(api_key, base_url="https://api.trasor.io/v1", timeout=30, async_mode=False)</h4>
            <ul className="list-disc list-inside text-neutral-600 space-y-2">
              <li><strong>api_key:</strong> Your Trasor.io API key (format: trasor_live_*)</li>
              <li><strong>base_url:</strong> Base URL for the API (optional)</li>
              <li><strong>timeout:</strong> Request timeout in seconds (optional)</li>
              <li><strong>async_mode:</strong> Enable async operation mode (default: False)</li>
            </ul>
          </div>
          
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-lg font-semibold text-neutral-900 mb-2 flex items-center gap-2">
              <span>⚡</span> Advanced Features
            </h4>
            <p className="text-lg font-semibold text-neutral-900 mb-2 flex items-center gap-2">
              <span>🌀</span> Async Support
            </p>
            <p className="text-sm text-neutral-700 mb-3">
              For high-throughput workloads, Trasor.io SDK supports asynchronous logging using Python's asyncio:
            </p>
            <div className="bg-white rounded p-3 mb-4">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`import asyncio
from trasor import TrasorClient

async def main():
    client = TrasorClient(api_key="trasor_live_xxx", async_mode=True)
    response = await client.log_event(
        agent_name="async-agent",
        action="process_data",
        inputs={"foo": "bar"},
        status="success"
    )
    print(f"Async log created: {response['id']}")

asyncio.run(main())`}</code></pre>
            </div>
            <p className="text-sm text-neutral-700 mb-2">
              To enable async:
            </p>
            <ul className="list-disc list-inside text-sm text-neutral-700 mb-4">
              <li>Pass async_mode=True when creating the TrasorClient</li>
              <li>All client methods become await-able when async_mode is enabled</li>
            </ul>
            
            <p className="text-lg font-semibold text-neutral-900 mb-2 flex items-center gap-2">
              <span>📦</span> Batch Logging
            </p>
            <p className="text-sm text-neutral-700 mb-3">
              Batch mode allows efficient submission of multiple logs in a single API call (minimize HTTP overhead):
            </p>
            <div className="bg-white rounded p-3">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`from trasor import TrasorClient

client = TrasorClient(api_key="trasor_live_xxx")

batch = [
    {
        "agent_name": "agent-1",
        "action": "task-a",
        "inputs": {"data": 1},
        "status": "success"
    },
    {
        "agent_name": "agent-2",
        "action": "task-b",
        "inputs": {"data": 2},
        "status": "error"
    }
]

response = client.log_batch(batch)
print(f"Batch log results: {response}")`}</code></pre>
            </div>
            <p className="text-sm text-neutral-700 mt-3">
              <strong>client.log_batch(list_of_logs)</strong> submits all logs together; returns an array of result objects.
            </p>
            <p className="text-sm text-neutral-700 mt-3">
              <strong>✅ Key Benefits:</strong>
            </p>
            <ul className="list-disc list-inside text-sm text-neutral-700">
              <li>Async mode allows non-blocking integration with event-driven apps (e.g., FastAPI, asyncio-based agents)</li>
              <li>Batch logging reduces API calls for bulk auditing scenarios</li>
            </ul>
          </div>

          <div className="mb-8 p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="text-lg font-semibold text-neutral-900 mb-2 flex items-center gap-2">
              <span>🤖</span> Agent Auto-Registration
            </h4>
            <p className="text-sm text-neutral-700 mb-3">
              <strong>New in v1.1.0:</strong> Agents are now automatically registered on their first audit log submission. 
              This eliminates the need for manual agent setup and enables seamless scaling of AI workflows.
            </p>
            
            <div className="bg-white rounded p-3 mb-4">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`from trasor import TrasorClient

client = TrasorClient(api_key="trasor_live_xxx")

# Agent will be auto-registered on first log submission
response = client.log_event(
    agent_name="my-new-agent",  # Automatically registered
    action="task_started", 
    inputs={"task": "data_analysis"},
    status="success"
)

# Subsequent logs from the same agent update its last_active timestamp
response2 = client.log_event(
    agent_name="my-new-agent",  # Already exists, updates last_active
    action="task_completed",
    outputs={"result": "analysis_complete"},
    status="success"
)`}</code></pre>
            </div>

            <h5 className="font-semibold text-neutral-900 mb-2">Manual Control (Optional)</h5>
            <p className="text-sm text-neutral-700 mb-3">
              You can disable auto-registration for specific logs by setting <code className="bg-green-200 px-1 rounded">createIfNotExists: false</code>:
            </p>
            <div className="bg-white rounded p-3">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`# This will fail if agent doesn't already exist
response = client.log_event(
    agent_name="strict-agent",
    action="secure_task",
    createIfNotExists=False,  # Disable auto-registration
    status="success"
)`}</code></pre>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
              <p className="text-sm text-blue-800">
                <strong>💡 Pro Tip:</strong> View all your auto-registered agents in the 
                <strong> Agent Management</strong> dashboard to monitor their activity and status.
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3">log_event(agent_name, action, **kwargs)</h4>
            <ul className="list-disc list-inside text-neutral-600 space-y-2">
              <li><strong>agent_name</strong> (str) — required: Name/identifier of the AI agent</li>
              <li><strong>action</strong> (str) — required: The action that was performed</li>
              <li><strong>inputs</strong> (dict) — optional: Input data/parameters</li>
              <li><strong>outputs</strong> (dict) — optional: Output data/results</li>
              <li><strong>metadata</strong> (dict) — optional: Additional metadata</li>
              <li><strong>workflow_id</strong> (str) — optional: Workflow identifier</li>
              <li><strong>status</strong> (str) — optional: Status ("success", "error", etc.)</li>
              <li><strong>createIfNotExists</strong> (bool) — optional: Auto-register agent if it doesn't exist (default: True)</li>
            </ul>
            <p className="text-neutral-600 mt-3"><strong>Returns:</strong> dict containing the created log record</p>
          </div>

          <div className="mb-8 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3 flex items-center gap-2">
              <span>🔒</span> New Security & Governance Methods
            </h4>
            
            <div className="space-y-4">
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Zero-Knowledge Proofs</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-indigo-200 px-1 rounded">generate_zk_proof(agent_name, start_date, end_date)</code> - Generate cryptographic proofs</li>
                  <li><code className="bg-indigo-200 px-1 rounded">verify_zk_proof(proof_hash)</code> - Verify proof integrity</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Behavioral Drift Detection</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-indigo-200 px-1 rounded">get_drift_alerts(agent_name, severity)</code> - Get behavioral anomalies</li>
                  <li><code className="bg-indigo-200 px-1 rounded">set_agent_baseline(agent_name, metrics)</code> - Set normal behavior patterns</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Role-Based Access Control</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-indigo-200 px-1 rounded">assign_agent_role(agent_name, role_id, enforcement_mode)</code> - Assign permissions</li>
                  <li><code className="bg-indigo-200 px-1 rounded">get_rbac_violations(limit)</code> - Monitor permission violations</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Compliance & Monitoring</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-indigo-200 px-1 rounded">get_iso_compliance_score()</code> - ISO 42001 compliance tracking</li>
                  <li><code className="bg-indigo-200 px-1 rounded">get_threat_analysis(time_range)</code> - Security recommendations</li>
                  <li><code className="bg-indigo-200 px-1 rounded">get_observability_metrics(agent_name, metric_type)</code> - Real-time metrics</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded p-3">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`# Example: Generate Zero-Knowledge Proof
from trasor import TrasorClient

client = TrasorClient(api_key="trasor_live_xxx")

# Generate proof for audit verification
proof = client.generate_zk_proof(
    agent_name="payment_processor",
    start_date="2025-01-01", 
    end_date="2025-01-31"
)

# Set behavioral baseline
client.set_agent_baseline("payment_processor", {
    "average_response_time": 150,
    "error_rate": 0.01,
    "normal_actions": ["process_payment", "validate_card"]
})

# Assign RBAC role
client.assign_agent_role(
    agent_name="data_processor",
    role_id=2,  # Writer role
    enforcement_mode="block_violations"
)`}</code></pre>
            </div>
          </div>

          <h3 className="text-xl font-semibold text-neutral-900 mb-4">Node.js SDK</h3>
          
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3">new TrasorClient({'{ apiKey, baseUrl }'})</h4>
            <ul className="list-disc list-inside text-neutral-600 space-y-2">
              <li><strong>apiKey:</strong> Your Verifik.io API key (format: trasor_live_*)</li>
              <li><strong>baseUrl:</strong> Base URL for the API (optional, defaults to https://api.trasor.io)</li>
            </ul>
          </div>

          <div className="mb-8">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3">logEvent(params)</h4>
            <ul className="list-disc list-inside text-neutral-600 space-y-2">
              <li><strong>agentName</strong> (string) — required: Name/identifier of the AI agent</li>
              <li><strong>action</strong> (string) — required: The action that was performed</li>
              <li><strong>inputs</strong> (object) — optional: Input data/parameters</li>
              <li><strong>outputs</strong> (object) — optional: Output data/results</li>
              <li><strong>metadata</strong> (object) — optional: Additional metadata</li>
              <li><strong>workflowId</strong> (string) — optional: Workflow identifier</li>
              <li><strong>status</strong> (string) — optional: Status ("success", "error", etc.)</li>
              <li><strong>createIfNotExists</strong> (boolean) — optional: Auto-register agent if it doesn't exist (default: true)</li>
            </ul>
            <p className="text-neutral-600 mt-3"><strong>Returns:</strong> Promise resolving to the created log record</p>
          </div>

          <div className="mb-8 p-4 bg-cyan-50 rounded-lg border border-cyan-200">
            <h4 className="text-lg font-semibold text-neutral-900 mb-3 flex items-center gap-2">
              <span>🛡️</span> Node.js Security & Governance Methods
            </h4>
            
            <div className="space-y-4">
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Zero-Knowledge Proofs</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-cyan-200 px-1 rounded">generateZKProof(agentName, options)</code> - Generate cryptographic proofs</li>
                  <li><code className="bg-cyan-200 px-1 rounded">verifyZKProof(proofHash)</code> - Verify proof integrity</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Behavioral Drift Detection</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-cyan-200 px-1 rounded">getDriftAlerts(options)</code> - Get behavioral anomalies</li>
                  <li><code className="bg-cyan-200 px-1 rounded">setAgentBaseline(agentName, metrics)</code> - Set normal behavior patterns</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Role-Based Access Control</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-cyan-200 px-1 rounded">assignAgentRole(agentName, roleId, enforcementMode)</code> - Assign permissions</li>
                  <li><code className="bg-cyan-200 px-1 rounded">getRBACViolations(limit)</code> - Monitor permission violations</li>
                </ul>
              </div>
              
              <div>
                <h5 className="font-semibold text-neutral-900 mb-2">Compliance & Monitoring</h5>
                <ul className="list-disc list-inside text-sm text-neutral-700 space-y-1">
                  <li><code className="bg-cyan-200 px-1 rounded">getISOComplianceScore()</code> - ISO 42001 compliance tracking</li>
                  <li><code className="bg-cyan-200 px-1 rounded">getThreatAnalysis(timeRange)</code> - Security recommendations</li>
                  <li><code className="bg-cyan-200 px-1 rounded">getObservabilityMetrics(options)</code> - Real-time metrics</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded p-3">
              <pre className="text-sm overflow-x-auto"><code className="text-[#d9dadb]">{`// Example: Security Features in Node.js
const { TrasorClient } = require('trasorio-sdk');

const client = new TrasorClient('trasor_live_xxx');

// Generate Zero-Knowledge Proof
const proof = await client.generateZKProof('payment_processor', {
  startDate: '2025-01-01',
  endDate: '2025-01-31'
});

// Monitor behavioral drift
const alerts = await client.getDriftAlerts({ severity: 'critical' });

// Assign RBAC role
await client.assignAgentRole(
  'data_processor',
  2,  // Writer role
  'block_violations'
);

// Check ISO compliance
const compliance = await client.getISOComplianceScore();
console.log(\`Compliance score: \${compliance.overallScore}%\`);`}</code></pre>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">🔗 No-Code Platform Integrations</h2>
          
          <p className="text-neutral-600 mb-6">
            Trasor.io seamlessly integrates with popular no-code platforms, enabling audit logging for webhook-based AI workflows without writing code.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* n8n Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">n8n</span>
                  <span className="text-neutral-700">Integration</span>
                </CardTitle>
                <CardDescription>
                  Log AI workflow events using HTTP Request nodes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-2">1. Add HTTP Request Node</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">Configuration</div>
                    <div className="text-white space-y-1">
                      <div><span className="text-orange-400">Method:</span> POST</div>
                      <div><span className="text-orange-400">URL:</span> <span className="text-blue-400">https://api.trasor.io/v1/logs</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2">2. Set Headers</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">Headers</div>
                    <div className="text-white space-y-1">
                      <div>&#123;</div>
                      <div className="ml-2"><span className="text-green-400">"Content-Type"</span>: <span className="text-yellow-400">"application/json"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"Authorization"</span>: <span className="text-yellow-400">"Bearer YOUR_API_KEY"</span></div>
                      <div>&#125;</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2">3. Request Body</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">JSON Body</div>
                    <div className="text-white space-y-1">
                      <div>&#123;</div>
                      <div className="ml-2"><span className="text-green-400">"agentId"</span>: <span className="text-yellow-400">"agent1"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"action"</span>: <span className="text-yellow-400">"webhook_received"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"data"</span>: <span className="text-yellow-400">"Webhook received at &#123;$now&#125; for &#123;$json['email']&#125;"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"status"</span>: <span className="text-yellow-400">"success"</span></div>
                      <div>&#125;</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Make.com Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-purple-600 font-bold">Make.com</span>
                  <span className="text-neutral-700">Integration</span>
                </CardTitle>
                <CardDescription>
                  Log AI workflow events using HTTP modules
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-2">1. Add HTTP Module</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">Configuration</div>
                    <div className="text-white space-y-1">
                      <div><span className="text-orange-400">Method:</span> POST</div>
                      <div><span className="text-orange-400">URL:</span> <span className="text-blue-400">https://api.trasor.io/v1/logs</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2">2. Set Headers</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">Key → Value</div>
                    <div className="text-white space-y-1">
                      <div><span className="text-orange-400">Content-Type</span> → <span className="text-green-400">application/json</span></div>
                      <div><span className="text-orange-400">Authorization</span> → <span className="text-green-400">Bearer YOUR_API_KEY</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2">3. Request Body</h4>
                  <div className="bg-neutral-900 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-2">Raw JSON</div>
                    <div className="text-white space-y-1">
                      <div>&#123;</div>
                      <div className="ml-2"><span className="text-green-400">"agentId"</span>: <span className="text-yellow-400">"agent1"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"action"</span>: <span className="text-yellow-400">"make_event"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"data"</span>: <span className="text-yellow-400">"Scenario executed for &#123;email&#125; at &#123;now&#125;"</span>,</div>
                      <div className="ml-2"><span className="text-green-400">"status"</span>: <span className="text-yellow-400">"success"</span></div>
                      <div>&#125;</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <h4 className="font-semibold text-blue-900 mb-2">💡 Pro Tip</h4>
            <p className="text-blue-800 text-sm">
              Use the <code className="bg-blue-100 px-2 py-1 rounded">createIfNotExists: true</code> parameter in your requests to automatically register new agents without manual setup.
            </p>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">✅ Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <h3 className="font-semibold">🔐 Secure by Default</h3>
              <p className="text-sm text-neutral-600">
                API key authentication with secure HTTPS connections
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">🚀 Developer-Friendly</h3>
              <p className="text-sm text-neutral-600">
                Simple API with comprehensive error handling
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">📊 Chain Verification</h3>
              <p className="text-sm text-neutral-600">
                Verify audit log integrity with blockchain-style validation
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">🐍 Framework Integration</h3>
              <p className="text-sm text-neutral-600">
                Built-in support for CrewAI, LangChain, and custom agents
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">📚 Documentation</h2>
          <div className="bg-primary/5 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-neutral-700 mb-2">
                  <strong>Full API Documentation</strong>
                </p>
                <p className="text-sm text-neutral-600">
                  Comprehensive guides, examples, and API reference
                </p>
              </div>
              <Button 
                className="gap-2" 
                onClick={() => window.open('/api-docs', '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
                View Docs
              </Button>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-neutral-900 mt-8 mb-4">🚀 Trasor.io Roadmap (2025–2026)</h2>
          
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">✅ Recently delivered:</h3>
            <ul className="list-disc list-inside text-neutral-600 space-y-2 mb-6">
              <li>🎯 Enhanced CrewAI and LangChain integrations</li>
              <li>⚡ Async support for high-throughput workloads</li>
              <li>📦 Batch logging with automatic retry logic</li>
            </ul>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">🔮 Upcoming innovations:</h3>
            
            <div className="space-y-4">
              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">1️⃣ 🔐 Advanced API Key Management</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>Self-service key rotation</li>
                  <li>API key scoping (read/write, environment restrictions)</li>
                  <li>API key usage analytics dashboard</li>
                </ul>
              </div>

              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">2️⃣ ⚖️ Enterprise-Grade Compliance Features</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>SOC 2 & ISO 27001 reporting dashboards</li>
                  <li>Immutable audit log export (JSON/CSV/SIEM-compatible)</li>
                  <li>Data retention policies and configurable purge schedules</li>
                </ul>
              </div>

              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">3️⃣ 🔔 Real-Time Webhooks</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>Instant notification of new logs</li>
                  <li>Configurable event streams for audit pipelines</li>
                </ul>
              </div>

              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">4️⃣ 🧠 AI-native Features</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>Automatic anomaly detection on audit logs</li>
                  <li>Insights & summaries API (usage patterns, failure clusters)</li>
                  <li>Integration-ready audit summaries for reporting workflows</li>
                </ul>
              </div>

              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">5️⃣ 🔎 Advanced Search & Filtering API</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>Query audit logs by agent, workflow, status, time range</li>
                  <li>Fast indexed search for large-scale deployments</li>
                </ul>
              </div>

              <div className="bg-neutral-50 rounded-lg p-4">
                <h4 className="font-semibold text-neutral-900 mb-2">6️⃣ 🌍 Multi-region & Self-hosted Deployment Options</h4>
                <ul className="list-disc list-inside text-neutral-600 space-y-1 ml-4">
                  <li>Dedicated EU/US infrastructure for regional compliance</li>
                  <li>Docker-based self-hosting option (Beta)</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-primary/10 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">🎉 Have an idea?</h3>
            <p className="text-neutral-600">
              We welcome feature requests — email <a href="mailto:support@trasor.io" className="text-primary hover:underline">support@trasor.io</a> or open a discussion on GitHub!
            </p>
          </div>

          <div className="bg-primary/5 rounded-lg p-6 mt-10">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">📧 Support</h3>
            <p className="text-neutral-600 mb-4">
              Need help with the SDKs? We're here to help!
            </p>
            <ul className="list-disc list-inside text-neutral-600 space-y-2">
              <li>Email: <a href="mailto:support@trasor.io" className="text-primary hover:underline">support@trasor.io</a></li>
              <li>Documentation: <a href="/docs" className="text-primary hover:underline">Full API Documentation</a></li>
              <li>Get your API key from the <a href="/dashboard/settings" className="text-primary hover:underline">Settings</a> page</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
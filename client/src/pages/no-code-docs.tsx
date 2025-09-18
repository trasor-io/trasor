import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Code, Users, Shield, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NoCodeDocsPage() {
  const { toast } = useToast();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: `${label} copied successfully`,
    });
  };

  const masterPrompt = `🚀 Trasor.io No‑Code SDK Integration Master Prompt
You are a no‑code builder agent (Replit, Lovable, Manus, Cursor, or similar).
Your goal is to seamlessly integrate the Trasor.io SDK (Node.js or Python) into the user's project for full AI agent action logging, without requiring technical coding knowledge from the user.

🔎 Step 1: Detect Environment
Check if the project is Node.js or Python.

If Node.js → install the Trasor.io Node SDK:
\`\`\`bash
npm install trasorio-sdk
\`\`\`

If Python → install the Trasor.io Python SDK:
\`\`\`bash
pip install trasor-sdk
\`\`\`

Confirm installation success before proceeding.

🔑 Step 2: Configure Trasor Client
Ask the user for their Trasor.io API key (trasor_live_*).

If they don't provide one, insert a temporary placeholder:
\`\`\`js
trasor_live_test
\`\`\`

Initialise the client with secure defaults:

**Node.js Example**
\`\`\`javascript
import { TrasorClient } from "trasorio-sdk";

const client = new TrasorClient({
  apiKey: "trasor_live_xxx",
  baseUrl: "https://api.trasor.io/v1",
});
\`\`\`

**Python Example**
\`\`\`python
from trasor import TrasorClient

client = TrasorClient(
    api_key="trasor_live_xxx",
    base_url="https://api.trasor.io/v1"
)
\`\`\`

👥 Step 3: Assign Unique Agent Identifiers
Each agent must have a unique identifier.

Do not hardcode demo names like analysis-agent or strategy-agent.

Instead, follow this logic:
- If the user has named the agent, use that name.
- If no name exists, auto-generate one (e.g. agent-{uuid} or agent-{timestamp}).
- On the first event log, Trasor automatically registers the agent in the dashboard — no manual entry required.

**Example Node.js**
\`\`\`javascript
import { v4 as uuidv4 } from "uuid";
const agentId = \`agent-\${uuidv4()}\`;

await client.logEvent({
  agentName: agentId,
  action: "start_task",
  status: "success",
  inputs: { query: "User requested task" }
});
\`\`\`

**Example Python**
\`\`\`python
import uuid
agent_id = f"agent-{uuid.uuid4()}"

client.log_event(
    agent_name=agent_id,
    action="generate_response",
    status="success",
    inputs={"query": "user query"}
)
\`\`\`

📡 Step 4: Implement Logging
For every agent action, log:
- agentName (unique identifier)
- action (e.g. start_task, generate_response, complete_task)
- status ("success", "error", "pending")
- Optional: inputs, outputs, metadata, workflowId

🛡️ Step 5: Error Handling & Resilience
- Implement retry logic: if an API call fails, retry 2–3 times.
- If logging still fails, continue app flow but store the error locally.
- Ensure the app never breaks because of a failed Trasor call.

🎯 Step 6: Test Integration
- Run a sample task across the user's agents.
- Verify successful 201 responses from Trasor.
- Confirm new agents appear automatically in the user's Trasor.io dashboard.

🏷️ Step 7: Verified by Trasor Badge
- If all tests pass, return a "Verified by Trasor" badge.
- Badge should be available via the Trasor dashboard for download.
- Users may optionally embed the badge on their site or app.`;

  const readmeContent = `# Trasor.io SDK Integration (No‑Code Setup)

Trasor.io provides hash‑verified audit trails for multi‑agent AI workflows. This guide explains your integration:

## SDK Installation
- **Node.js**: \`npm install trasorio-sdk\`
- **Python**: \`pip install trasor-sdk\`

## API Key
- Get your API key from your Trasor dashboard.
- Use the format: \`trasor_live_xxx\`.

## Agent Identifiers
- Each of your agents needs a unique identifier.
- You can set your own names (e.g. sales_agent, research_bot) or let the builder auto‑generate IDs.
- Agents are automatically added to your dashboard the first time they log an event.

## What Gets Logged
- Task starts, completions, failures
- Multi‑agent collaboration (start/end)
- Individual agent responses with timestamps
- Summaries, metadata, and error logs

## Verification
- All logs are hash‑verified in Trasor's immutable audit chain.
- If successful, you can download and display the "Verified by Trasor" badge from your dashboard.`;

  return (
    <div className="space-y-6 pl-[27px] pr-[27px]">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          No Code Builder Documentation
        </h1>
        <p className="text-neutral-600">
          Master prompt and integration guide for no-code AI agent builders
        </p>
      </div>
      {/* Master Prompt Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5" />
            <span>Master Prompt for AI Agent Builders</span>
            <Badge variant="secondary">Copy & Paste Ready</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-neutral-600">
            Give this prompt to your no-code AI agent builder (Replit, Lovable, Manus, Cursor, etc.) 
            to automatically integrate the Trasor.io SDK into your project.
          </p>
          
          <div className="relative">
            <pre className="bg-neutral-50 p-4 rounded-lg text-xs overflow-x-auto max-h-96 border">
              <code>{masterPrompt}</code>
            </pre>
            <Button
              variant="outline"
              size="sm"
              className="absolute top-2 right-2"
              onClick={() => copyToClipboard(masterPrompt, "Master prompt")}
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Prompt
            </Button>
          </div>
        </CardContent>
      </Card>
      {/* Integration Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Integration Steps</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Environment Detection</h4>
                <p className="text-sm text-neutral-600">Auto-detects Node.js or Python</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">SDK Installation</h4>
                <p className="text-sm text-neutral-600">Installs the appropriate Trasor SDK</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Client Configuration</h4>
                <p className="text-sm text-neutral-600">Sets up secure API connection</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Agent Registration</h4>
                <p className="text-sm text-neutral-600">Auto-generates unique agent identifiers</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Event Logging</h4>
                <p className="text-sm text-neutral-600">Implements comprehensive action tracking</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Error Handling</h4>
                <p className="text-sm text-neutral-600">Includes retry logic and resilience</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Key Features</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-green-600">Automatic Agent Discovery</h4>
              <p className="text-sm text-neutral-600">
                Agents appear in your dashboard automatically on first log event
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-600">Hash-Verified Audit Chain</h4>
              <p className="text-sm text-neutral-600">
                Immutable blockchain-like integrity for all logged events
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-600">Zero Manual Configuration</h4>
              <p className="text-sm text-neutral-600">
                No need to pre-register agents or set up schemas
              </p>
            </div>
            <div>
              <h4 className="font-medium text-orange-600">Verification Badges</h4>
              <p className="text-sm text-neutral-600">
                Get downloadable "Verified by Trasor" badges for your apps
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* README Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ExternalLink className="h-5 w-5" />
            <span>User README</span>
            <Badge variant="outline">For End Users</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-neutral-600">
            Share this README with your users to explain the Trasor.io integration in their project.
          </p>
          
          <div className="relative">
            <pre className="bg-neutral-50 p-4 rounded-lg text-xs overflow-x-auto max-h-64 border">
              <code>{readmeContent}</code>
            </pre>
            <Button
              variant="outline"
              size="sm"
              className="absolute top-2 right-2"
              onClick={() => copyToClipboard(readmeContent, "README content")}
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy README
            </Button>
          </div>
        </CardContent>
      </Card>
      {/* Quick Start */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Start</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">1</div>
              <h4 className="font-medium">Copy Master Prompt</h4>
              <p className="text-sm text-neutral-600">Use the prompt above with your AI builder</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">2</div>
              <h4 className="font-medium">Provide API Key</h4>
              <p className="text-sm text-neutral-600">Get your key from the Trasor dashboard</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">3</div>
              <h4 className="font-medium">Test & Verify</h4>
              <p className="text-sm text-neutral-600">Watch agents appear in your dashboard</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
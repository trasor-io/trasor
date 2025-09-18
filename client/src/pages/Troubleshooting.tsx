import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Code, 
  Globe, 
  Settings,
  Terminal,
  FileText,
  Zap,
  HelpCircle
} from "lucide-react";

export default function Troubleshooting() {
  const CodeBlock = ({ children, language = "javascript" }: { children: string; language?: string }) => (
    <div className="relative">
      <div className="absolute top-2 right-2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
        {language}
      </div>
      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
        <code>{children}</code>
      </pre>
    </div>
  );

  const StatusBadge = ({ type, children }: { type: 'success' | 'error' | 'warning' | 'info'; children: React.ReactNode }) => {
    const variants = {
      success: "bg-green-50 text-green-700 border-green-200",
      error: "bg-red-50 text-red-700 border-red-200",
      warning: "bg-yellow-50 text-yellow-700 border-yellow-200",
      info: "bg-blue-50 text-blue-700 border-blue-200"
    };
    
    return (
      <Badge variant="secondary" className={variants[type]}>
        {children}
      </Badge>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <HelpCircle className="w-6 h-6 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-neutral-900">Troubleshooting Guide</h1>
        <p className="text-neutral-600 max-w-2xl mx-auto">
          Diagnose and resolve common issues with your Trasor.io dashboard, API, and agent integrations.
        </p>
      </div>

      {/* Issue 1: Agent Logs Not Appearing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Agent Logs Not Appearing in Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Check</StatusBadge>
              <div className="flex-1">
                <h4 className="font-medium mb-2">Agent API requests:</h4>
                <p className="text-sm text-neutral-600 mb-3">
                  Ensure agentId, action, and status fields are being correctly sent in requests.
                </p>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Example minimal payload:</p>
                  <CodeBlock language="json">
{`{
  "agentId": "agent1",
  "action": "startup",
  "status": "success",
  "data": "Agent agent1 started at 2025-07-17T13:00:00Z"
}`}
                  </CodeBlock>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Check</StatusBadge>
              <div className="flex-1">
                <h4 className="font-medium mb-2">API Key:</h4>
                <p className="text-sm text-neutral-600 mb-3">
                  Confirm your API key is valid and correctly passed:
                </p>
                <CodeBlock language="makefile">
{`Authorization: Bearer <your_api_key>`}
                </CodeBlock>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Check</StatusBadge>
              <div className="flex-1">
                <h4 className="font-medium mb-2">API URL:</h4>
                <p className="text-sm text-neutral-600 mb-3">
                  For production: <code className="bg-muted px-2 py-1 rounded text-sm">https://api.trasor.io/v1/logs</code>
                </p>
                <p className="text-sm text-neutral-600">
                  Avoid calling localhost endpoints if deployed.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issue 2: Dashboard Stats Not Updating */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Dashboard Stats / Logs Not Updating
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="warning">Common causes:</StatusBadge>
              <div className="flex-1">
                <h4 className="font-medium mb-2">Wrong environment:</h4>
                <p className="text-sm text-neutral-600">
                  Ensure the dashboard frontend is pointing at the production API base URL 
                  (<code className="bg-muted px-2 py-1 rounded text-sm">https://api.trasor.io/v1</code>), not localhost.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="warning">Common causes:</StatusBadge>
              <div className="flex-1">
                <h4 className="font-medium mb-2">Network requests failing silently:</h4>
                <p className="text-sm text-neutral-600">
                  Check the browser console (F12 &gt; Console tab) for network failures or uncaught promise rejections.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issue 3: CORS Errors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            CORS Errors (Access-Control-Allow-Origin)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="error">Example symptom:</StatusBadge>
              <div className="flex-1">
                <CodeBlock language="pgsql">
{`Access to fetch at 'https://api.trasor.io/v1/stats' from origin 'https://your-app.replit.dev' has been blocked by CORS policy.`}
                </CodeBlock>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="info">📢 Cause:</StatusBadge>
              <div className="flex-1">
                <p className="text-sm text-neutral-600">
                  CORS (Cross-Origin Resource Sharing) prevents your dashboard from calling an API on a different domain 
                  unless that API explicitly allows it.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Resolution:</StatusBadge>
              <div className="flex-1 space-y-3">
                <p className="text-sm text-neutral-600">
                  Call your API from a backend service, not directly from frontend code.
                </p>
                <p className="text-sm text-neutral-600">
                  Proxy API requests through your backend or set up correct CORS headers on your API.
                </p>
                <div className="space-y-2">
                  <p className="text-sm font-medium">If you are using Replit or Vite:</p>
                  <ul className="text-sm text-neutral-600 list-disc list-inside space-y-1">
                    <li>Configure environment-specific API base URLs correctly.</li>
                    <li>Avoid localhost vs production mismatches.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issue 4: SDK Errors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5 text-primary" />
            SDK Errors (e.g., unexpected keyword arguments)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="error">Example symptom:</StatusBadge>
              <div className="flex-1">
                <CodeBlock language="css">
{`TypeError: TrasorClient.log_event() got an unexpected keyword argument 'data'`}
                </CodeBlock>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="info">📢 Cause:</StatusBadge>
              <div className="flex-1">
                <p className="text-sm text-neutral-600">
                  Mismatch between SDK version and API contract.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Resolution:</StatusBadge>
              <div className="flex-1 space-y-3">
                <div className="space-y-2">
                  <p className="text-sm font-medium">If using trasorio-sdk[async]:</p>
                  <p className="text-sm text-neutral-600">Call with expected arguments:</p>
                  <CodeBlock language="python">
{`await trasor_client.log_event(
  agentId="agent1",
  action="startup",
  data="Agent started",
  status="success"
)`}
                  </CodeBlock>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">If calling legacy methods:</p>
                  <p className="text-sm text-neutral-600">
                    Use older signature with agent_name, action, inputs, outputs, metadata.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issue 5: Stats API returning HTML */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Stats API returning unexpected HTML
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="error">Example symptom:</StatusBadge>
              <div className="flex-1">
                <CodeBlock language="php-template">
{`Raw stats response: {'message': '<!DOCTYPE html> ...'}`}
                </CodeBlock>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="info">📢 Cause:</StatusBadge>
              <div className="flex-1">
                <ul className="text-sm text-neutral-600 list-disc list-inside space-y-1">
                  <li>Calling the wrong API path (/stats instead of /v1/stats).</li>
                  <li>SDK routing mismatch.</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Resolution:</StatusBadge>
              <div className="flex-1 space-y-3">
                <p className="text-sm text-neutral-600">
                  Ensure your SDK or client requests <code className="bg-muted px-2 py-1 rounded text-sm">https://api.trasor.io/v1/stats</code>.
                </p>
                <p className="text-sm text-neutral-600">
                  Confirm API key is provided for stats endpoint (required for authenticated stats call).
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issue 6: Network Tab Empty */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-primary" />
            Network Tab Empty but Console Full of Errors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <StatusBadge type="info">✅ Why?</StatusBadge>
              <div className="flex-1">
                <p className="text-sm text-neutral-600">
                  If CORS blocks requests, they might fail before they even hit the remote server — 
                  so they won't show in the Network tab as successful requests.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <StatusBadge type="success">✅ Resolution:</StatusBadge>
              <div className="flex-1">
                <p className="text-sm text-neutral-600 mb-3">Always cross-check:</p>
                <ul className="text-sm text-neutral-600 list-disc list-inside space-y-1">
                  <li><strong>Console tab:</strong> for network errors.</li>
                  <li><strong>Network tab:</strong> for actual outgoing requests.</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* General Debugging Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            General Debugging Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-3">
              <h4 className="font-medium">Log every outgoing API call including:</h4>
              <p className="text-sm text-neutral-600">Method, URL, headers, payload.</p>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Add debug logging in your SDK wrapper to trace failures.</h4>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Validate API key format (no trailing spaces/newlines).</h4>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Use curl to check if API responds outside of the dashboard environment:</h4>
              <CodeBlock language="bash">
{`curl -v -H "Authorization: Bearer <api_key>" https://api.trasor.io/v1/stats`}
              </CodeBlock>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* If All Else Fails */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary" />
            If All Else Fails
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-3">
              <h4 className="font-medium">Check Trasor.io status page (if available).</h4>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Contact support with:</h4>
              <ul className="text-sm text-neutral-600 list-disc list-inside space-y-1">
                <li>API key (last 4 chars only for reference)</li>
                <li>Agent IDs involved</li>
                <li>Timestamp of failed calls</li>
                <li>Full console logs</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Footer */}
      <div className="text-center text-sm text-neutral-500">
        <p>
          Need more help? Visit our <a href="/support" className="text-primary hover:underline">Support page</a> or 
          check our <a href="/api-docs" className="text-primary hover:underline">API documentation</a>.
        </p>
      </div>
    </div>
  );
}
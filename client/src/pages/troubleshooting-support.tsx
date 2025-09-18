import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
  HelpCircle,
  Mail, 
  MessageSquare, 
  Book
} from "lucide-react";
import { Link } from "wouter";

export default function TroubleshootingSupport() {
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
    <TooltipProvider>
      <div className="w-full">
        {/* Page Header */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="pl-12 md:pl-0">
              <h1 className="text-2xl font-semibold text-neutral-900">Troubleshooting & Support</h1>
              <p className="text-sm text-neutral-600 mt-1">
                Resolve common issues and get help with Trasor.io
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Quick Support Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  Contact Support
                </CardTitle>
                <CardDescription>
                  Send us a message and we'll get back to you within 24 hours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your name" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="you@example.com" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea 
                      id="message" 
                      placeholder="Describe your issue or question..."
                      rows={5}
                    />
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button className="w-full bg-primary hover:bg-primary/90">
                        Send Message
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Send your support request directly to our team</p>
                    </TooltipContent>
                  </Tooltip>
                </form>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="w-5 h-5 text-primary" />
                    Documentation
                  </CardTitle>
                  <CardDescription>
                    Find answers in our comprehensive guides
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/quick-start" title="Trasor.io Quick Start Guide - Get started in minutes">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <HelpCircle className="w-4 h-4 mr-2" />
                            Quick Start Guide
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Get started with Trasor.io in just a few steps</p>
                        </TooltipContent>
                      </Tooltip>
                    </Link>
                    <Link href="/api-docs" title="Trasor.io API Documentation - Complete developer reference">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <Code className="w-4 h-4 mr-2" />
                            API Documentation
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Complete API reference and integration examples</p>
                        </TooltipContent>
                      </Tooltip>
                    </Link>
                    <Link href="/sdk" title="Trasor.io SDK Documentation - Integration guides for Python and Node.js">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <FileText className="w-4 h-4 mr-2" />
                            SDK Reference
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Python and Node.js SDK documentation with examples</p>
                        </TooltipContent>
                      </Tooltip>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-primary" />
                    Direct Contact
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600 mb-4">
                    For immediate assistance or enterprise inquiries:
                  </p>
                  <a 
                    href="mailto:support@trasor.io" 
                    title="Email Trasor.io Support - Get help with your account and technical questions"
                    className="text-primary hover:underline font-medium"
                  >
                    support@trasor.io
                  </a>
                  <p className="text-xs text-neutral-500 mt-2">
                    We typically respond within 24 hours. For urgent enterprise matters, include "URGENT" in your subject line.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator className="my-8" />

          {/* Troubleshooting Section */}
          <div className="space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <HelpCircle className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-neutral-900">Common Issues & Solutions</h2>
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
          </div>

          <Separator className="my-8" />

          {/* Footer */}
          <div className="text-center text-sm text-neutral-500">
            <p>
              For additional help, use the contact form above or check our{" "}
              <a href="/api-docs" className="text-primary hover:underline">API documentation</a> and{" "}
              <a href="/quick-start" className="text-primary hover:underline">Quick Start guide</a>.
            </p>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
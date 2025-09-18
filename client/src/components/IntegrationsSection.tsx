import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Code, Settings, ExternalLink, Copy, CheckCircle, Brain } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function IntegrationsSection() {
  const { toast } = useToast();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    toast({
      description: `${label} copied to clipboard`,
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const n8nHeaders = `{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_API_KEY"
}`;

  const n8nBody = `{
  "agentId": "agent1",
  "action": "webhook_received",
  "data": "Webhook received at {{$now}} for {{$json['email']}}",
  "status": "success"
}`;

  const makeBody = `{
  "agentId": "agent1",
  "action": "make_event",
  "data": "Scenario executed for {{email}} at {{now}}",
  "status": "success"
}`;

  return (
    <section className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="w-6 h-6 text-primary" />
            <Badge variant="outline" className="text-sm">
              No-Code Integration
            </Badge>
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            No-Code Compatible Audit Infrastructure
          </h2>
          <p className="text-lg text-neutral-600">
            Add trusted audit logging to AI agents built with <a href="/no-code-docs" title="No-code AI agent builder integration guide" className="text-primary hover:text-primary/80 underline">Replit AI, Lovable, Cursor</a>, and other no-code builders, or workflows created in <a href="https://n8n.io/" title="n8n.io - Free and open fair-code licensed workflow automation tool" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">n8n</a> and <a href="https://www.make.com/" title="Make.com - Visual platform for workflow automation" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">Make.com</a>. 
            Perfect for maintaining compliance without writing backend code.
          </p>
        </div>

        {/* AI Agent Builder Integration */}
        <Card className="border-0 shadow-sm mb-12 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Brain className="w-6 h-6 text-primary" />
                <Badge variant="outline" className="text-sm bg-white">
                  AI Agent Builders
                </Badge>
              </div>
              <h3 className="text-2xl font-semibold text-neutral-900 mb-4">
                One-Click Integration for AI Agent Builders
              </h3>
              <p className="text-lg text-neutral-600 mb-6 max-w-2xl mx-auto">
                Building AI agents with Replit AI, Lovable, Cursor, or other no-code platforms? 
                Copy our master prompt and get automatic audit logging in seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                  <a href="/no-code-docs">
                    <Brain className="mr-2 w-4 h-4" />
                    View Integration Guide
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="/register">
                    Get API Key
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Use Cases */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Settings className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Webhook Logging</h3>
                  <p className="text-sm text-neutral-600">
                    Log every external webhook received by n8n or Make for full traceability.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Code className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">User Actions</h3>
                  <p className="text-sm text-neutral-600">
                    Record user actions flowing through your no-code workflows.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-neutral-900 mb-2">Immutable Audit Trail</h3>
                  <p className="text-sm text-neutral-600">
                    Maintain tamper-proof logs even without backend development.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Integration Guides */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* n8n Integration */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">n8n</span>
                </div>
                n8n Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">1. Add HTTP Request Node</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-neutral-400 text-sm">Configuration</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard("POST https://api.trasor.io/v1/logs", "n8n config")}
                        className="h-6 text-neutral-400 hover:text-white"
                      >
                        {copiedCode === "n8n config" ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <div className="text-white text-sm font-mono">
                      <div>Method: <span className="text-green-400">POST</span></div>
                      <div>URL: <span className="text-blue-400">https://api.trasor.io/v1/logs</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">2. Set Headers</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-neutral-400 text-sm">Headers</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(n8nHeaders, "n8n headers")}
                        className="h-6 text-neutral-400 hover:text-white"
                      >
                        {copiedCode === "n8n headers" ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <pre className="text-white text-sm font-mono overflow-x-auto">
                      {n8nHeaders}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">3. Request Body</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-neutral-400 text-sm">JSON Body</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(n8nBody, "n8n body")}
                        className="h-6 text-neutral-400 hover:text-white"
                      >
                        {copiedCode === "n8n body" ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <pre className="text-white text-sm font-mono overflow-x-auto">
                      {n8nBody}
                    </pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Make.com Integration */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-purple-600 font-bold text-sm">Make</span>
                </div>
                Make.com Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">1. Add HTTP Module</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-neutral-400 text-sm">Configuration</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard("POST https://api.trasor.io/v1/logs", "make config")}
                        className="h-6 text-neutral-400 hover:text-white"
                      >
                        {copiedCode === "make config" ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <div className="text-white text-sm font-mono">
                      <div>Method: <span className="text-green-400">POST</span></div>
                      <div>URL: <span className="text-blue-400">https://api.trasor.io/v1/logs</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">2. Set Headers</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="text-white text-sm font-mono">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-neutral-400 mb-1">Key</div>
                          <div>Content-Type</div>
                          <div>Authorization</div>
                        </div>
                        <div>
                          <div className="text-neutral-400 mb-1">Value</div>
                          <div>application/json</div>
                          <div>Bearer YOUR_API_KEY</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">3. Request Body</h4>
                  <div className="bg-neutral-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-neutral-400 text-sm">Raw JSON</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(makeBody, "make body")}
                        className="h-6 text-neutral-400 hover:text-white"
                      >
                        {copiedCode === "make body" ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <pre className="text-white text-sm font-mono overflow-x-auto">
                      {makeBody}
                    </pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* API Basics */}
        <Card className="border-0 shadow-sm mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Code className="w-5 h-5 text-primary" />
              API Basics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-neutral-900 mb-2">Base URL</h4>
                <code className="bg-neutral-100 px-3 py-2 rounded text-sm block">
                  https://api.trasor.io/v1
                </code>
              </div>
              <div>
                <h4 className="font-medium text-neutral-900 mb-2">Authentication</h4>
                <code className="bg-neutral-100 px-3 py-2 rounded text-sm block">
                  Authorization: Bearer YOUR_API_KEY
                </code>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-neutral-900 mb-2">Required Fields</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Badge variant="outline" className="text-xs">agentId</Badge>
                  <span className="text-sm text-neutral-600 ml-2">Identifier for your agent/workflow</span>
                </div>
                <div>
                  <Badge variant="outline" className="text-xs">action</Badge>
                  <span className="text-sm text-neutral-600 ml-2">Description of the action performed</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card className="border-0 shadow-sm mt-8">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-neutral-900 mb-1">Do I need to worry about CORS?</h4>
              <p className="text-sm text-neutral-600">
                No. Make.com and n8n operate as server-side environments so there are no browser-origin restrictions.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-neutral-900 mb-1">Is the API rate-limited?</h4>
              <p className="text-sm text-neutral-600">
                Yes. Free plans include 500 logs per month, Pro plans include 20,000 logs per month. Check your usage in the dashboard.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-neutral-900 mb-1">What happens if Trasor.io is temporarily unavailable?</h4>
              <p className="text-sm text-neutral-600">
                Both platforms allow retry and error handling policies. Configure your workflow to retry or continue on failure.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
            <a href="/register">
              Get Started for Free
              <ExternalLink className="ml-2 w-4 h-4" />
            </a>
          </Button>
          <p className="text-sm text-neutral-500 mt-4">
            Questions? Email us at{" "}
            <a href="mailto:support@trasor.io" className="text-primary hover:underline">
              support@trasor.io
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
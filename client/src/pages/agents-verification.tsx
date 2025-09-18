import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Activity, 
  Check, 
  Download, 
  Copy, 
  ExternalLink, 
  Shield, 
  Code 
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

type Agent = {
  id: number;
  name: string;
  displayName: string | null;
  metadata: string;
  firstSeenAt: string;
  lastActiveAt: string;
  createdAt: string;
};

export default function AgentsVerification() {
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [badgeStyle, setBadgeStyle] = useState<'light' | 'dark'>('light');
  const [badgeSize, setBadgeSize] = useState<'small' | 'medium' | 'large'>('medium');

  const { data, isLoading, error } = useQuery<{ agents: Agent[] }>({
    queryKey: ['/v1/agents'],
  });

  const agents = data?.agents || [];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: `${label} copied successfully`,
    });
  };

  const generateEmbedCode = (agentId: string, style: string, size: string) => {
    return `<script src="${window.location.origin}/v1/badge.js?agentId=${agentId}&style=${style}&size=${size}"></script>`;
  };

  const generateImageUrl = (agentId: string, style: string, size: string) => {
    return `${window.location.origin}/v1/badge/${agentId}?style=${style}&size=${size}`;
  };

  const generateVerificationUrl = (agentId: string) => {
    return `${window.location.origin}/verify/${agentId}`;
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-semibold text-neutral-900">Agents & Verification Badges</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Manage your AI agents and create verification badges
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Auto-Registration Feature Info */}
        <Card className="mb-8 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Check className="w-5 h-5" />
              Auto-Registration Active
            </CardTitle>
            <CardDescription className="text-green-700">
              New agents are automatically registered on their first audit log submission. 
              Set <code className="bg-green-200 px-1 rounded">createIfNotExists: false</code> in your SDK to disable this for specific logs.
            </CardDescription>
          </CardHeader>
        </Card>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-neutral-200 rounded"></div>
                    <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">Failed to load agents. Please try again.</p>
            </CardContent>
          </Card>
        ) : agents.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <User className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-neutral-900 mb-2">No Agents Yet</h3>
              <p className="text-neutral-600 mb-4">
                Agents will appear here automatically when they first submit audit logs using your API key.
              </p>
              <div className="bg-neutral-100 p-4 rounded-lg text-sm text-neutral-700">
                <strong>Next steps:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>Install the Trasor SDK in your agent project</li>
                  <li>Configure your API key</li>
                  <li>Submit your first audit log</li>
                  <li>Your agent will appear here automatically</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Agents Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900 mb-4">Your Agents</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {agents.map((agent) => {
                    const isRecentlyActive = new Date(agent.lastActiveAt) > new Date(Date.now() - 24 * 60 * 60 * 1000);
                    const metadata = agent.metadata ? JSON.parse(agent.metadata) : {};
                    
                    return (
                      <Card key={agent.id} className="hover:shadow-md transition-shadow">
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <User className="w-5 h-5 text-neutral-600" />
                              <span className="truncate">{agent.displayName || agent.name}</span>
                            </div>
                            <Badge variant={isRecentlyActive ? "default" : "secondary"}>
                              {isRecentlyActive ? "Active" : "Inactive"}
                            </Badge>
                          </CardTitle>
                          <CardDescription className="truncate">
                            Agent ID: {agent.name}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-neutral-600">
                              <Calendar className="w-4 h-4" />
                              <span>First seen: {formatDistanceToNow(new Date(agent.firstSeenAt), { addSuffix: true })}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-neutral-600">
                              <Activity className="w-4 h-4" />
                              <span>Last active: {formatDistanceToNow(new Date(agent.lastActiveAt), { addSuffix: true })}</span>
                            </div>
                            <div className="pt-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="w-full"
                                onClick={() => setSelectedAgent(agent.name)}
                              >
                                <Shield className="w-4 h-4 mr-2" />
                                Create Badge
                              </Button>
                            </div>
                            {Object.keys(metadata).length > 0 && (
                              <div className="mt-4 p-3 bg-neutral-50 rounded-lg">
                                <h4 className="text-sm font-medium text-neutral-900 mb-2">Metadata</h4>
                                <pre className="text-xs text-neutral-600 overflow-x-auto">
                                  {JSON.stringify(metadata, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              <Separator className="my-8" />

              {/* Verification Badges Section */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-900 mb-2">Verification Badges</h2>
                  <p className="text-neutral-600">
                    Create and manage verification badges for your agents
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Agent Selection */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Shield className="h-5 w-5" />
                        <span>Select Agent</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="agent-select">Choose an agent to create a badge for:</Label>
                        <select
                          id="agent-select"
                          className="w-full mt-1 px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          value={selectedAgent}
                          onChange={(e) => setSelectedAgent(e.target.value)}
                        >
                          <option value="">Select an agent...</option>
                          {agents.map((agent) => (
                            <option key={agent.name} value={agent.name}>
                              {(agent.displayName || agent.name)} ({agent.name})
                            </option>
                          ))}
                        </select>
                      </div>

                      {selectedAgent && (
                        <div className="space-y-4">
                          <div>
                            <Label>Badge Style:</Label>
                            <div className="flex space-x-2 mt-1">
                              <Button
                                variant={badgeStyle === 'light' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setBadgeStyle('light')}
                              >
                                Light
                              </Button>
                              <Button
                                variant={badgeStyle === 'dark' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setBadgeStyle('dark')}
                              >
                                Dark
                              </Button>
                            </div>
                          </div>

                          <div>
                            <Label>Badge Size:</Label>
                            <div className="flex space-x-2 mt-1">
                              <Button
                                variant={badgeSize === 'small' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setBadgeSize('small')}
                              >
                                Small
                              </Button>
                              <Button
                                variant={badgeSize === 'medium' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setBadgeSize('medium')}
                              >
                                Medium
                              </Button>
                              <Button
                                variant={badgeSize === 'large' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setBadgeSize('large')}
                              >
                                Large
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Badge Preview */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Badge Preview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {selectedAgent ? (
                        <div className="space-y-4">
                          <div className="p-4 bg-neutral-50 rounded-lg text-center">
                            <img
                              src={generateImageUrl(selectedAgent, badgeStyle, badgeSize)}
                              alt="Verification Badge"
                              className="mx-auto"
                              style={{ maxWidth: '200px' }}
                            />
                          </div>
                          <div className="text-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(generateVerificationUrl(selectedAgent), '_blank')}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View Verification Page
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-neutral-500">
                          Select an agent to see the badge preview
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Badge Downloads & Code */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Download & Embed</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {selectedAgent ? (
                        <Tabs defaultValue="embed" className="w-full">
                          <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="embed">Embed Code</TabsTrigger>
                            <TabsTrigger value="download">Download</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="embed" className="space-y-4">
                            <div>
                              <Label htmlFor="embed-code">Live Badge Widget:</Label>
                              <div className="mt-1 flex">
                                <Input
                                  id="embed-code"
                                  value={generateEmbedCode(selectedAgent, badgeStyle, badgeSize)}
                                  readOnly
                                  className="font-mono text-xs"
                                />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="ml-2"
                                  onClick={() => copyToClipboard(
                                    generateEmbedCode(selectedAgent, badgeStyle, badgeSize),
                                    "Embed code"
                                  )}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="image-url">Direct Image URL:</Label>
                              <div className="mt-1 flex">
                                <Input
                                  id="image-url"
                                  value={generateImageUrl(selectedAgent, badgeStyle, badgeSize)}
                                  readOnly
                                  className="font-mono text-xs"
                                />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="ml-2"
                                  onClick={() => copyToClipboard(
                                    generateImageUrl(selectedAgent, badgeStyle, badgeSize),
                                    "Image URL"
                                  )}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="verification-url">Verification Page:</Label>
                              <div className="mt-1 flex">
                                <Input
                                  id="verification-url"
                                  value={generateVerificationUrl(selectedAgent)}
                                  readOnly
                                  className="font-mono text-xs"
                                />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="ml-2"
                                  onClick={() => copyToClipboard(
                                    generateVerificationUrl(selectedAgent),
                                    "Verification URL"
                                  )}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="download" className="space-y-4">
                            <Button
                              className="w-full"
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = generateImageUrl(selectedAgent, badgeStyle, badgeSize);
                                link.download = `trasor-badge-${selectedAgent}-${badgeStyle}-${badgeSize}.svg`;
                                link.click();
                              }}
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download SVG Badge
                            </Button>
                            
                            <p className="text-sm text-neutral-600 text-center">
                              Static badges are perfect for presentations, documentation, or when live updates aren't needed.
                            </p>
                          </TabsContent>
                        </Tabs>
                      ) : (
                        <div className="p-8 text-center text-neutral-500">
                          Select an agent to get download links and embed codes
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Usage Instructions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Code className="h-5 w-5" />
                      <span>Usage Instructions</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-neutral-900 mb-2">Live Badge Widget</h4>
                      <p className="text-sm text-neutral-600 mb-2">
                        The live badge widget automatically updates to reflect your agent's current verification status. 
                        Simply copy the embed code and paste it into your website's HTML.
                      </p>
                      <div className="bg-neutral-50 p-3 rounded-md">
                        <code className="text-xs">
                          {`<script src="https://trasor.io/v1/badge.js?agentId=YOUR_AGENT_ID&style=light&size=medium"></script>`}
                        </code>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-neutral-900 mb-2">Static Badge Image</h4>
                      <p className="text-sm text-neutral-600 mb-2">
                        Use the direct image URL for static implementations. The badge reflects the verification status at the time of loading.
                      </p>
                      <div className="bg-neutral-50 p-3 rounded-md">
                        <code className="text-xs">
                          {`<img src="https://trasor.io/v1/badge/YOUR_AGENT_ID?style=light&size=medium" alt="Verified by Trasor" />`}
                        </code>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-neutral-900 mb-2">Badge Security</h4>
                      <p className="text-sm text-neutral-600">
                        All badges are cryptographically secured and served directly from Trasor's servers. 
                        Each badge links to a public verification page that provides detailed verification information.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
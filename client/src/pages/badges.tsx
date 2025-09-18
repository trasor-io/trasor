import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Copy, ExternalLink, Shield, Code } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Agent {
  id: number;
  name: string;
  displayName: string;
  lastActiveAt: string;
}

export default function BadgesPage() {
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [badgeStyle, setBadgeStyle] = useState<'light' | 'dark'>('light');
  const [badgeSize, setBadgeSize] = useState<'small' | 'medium' | 'large'>('medium');

  const { data: agentsResponse, isLoading: agentsLoading } = useQuery<{ agents: Agent[] }>({
    queryKey: ['/v1/agents'],
  });

  const agents = agentsResponse?.agents || [];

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

  if (agentsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
            Verified by Trasor Badges
          </h1>
          <p className="text-neutral-600">
            Loading your agents...
          </p>
        </div>
      </div>
    );
  }

  if (!agents || agents.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
            Verified by Trasor Badges
          </h1>
          <p className="text-neutral-600">
            Create verification badges for your agents
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <Shield className="h-16 w-16 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">No Agents Found</h3>
            <p className="text-neutral-600 mb-4">
              You need to have agents registered with Trasor.io to create verification badges.
            </p>
            <p className="text-sm text-neutral-500">
              Agents are automatically registered when they first submit audit logs using the Trasor SDK.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          Verified by Trasor Badges
        </h1>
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
                    {agent.displayName} ({agent.name})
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
  );
}
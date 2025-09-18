import { ArrowLeft, User, Calendar, Activity, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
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

export default function Agents() {
  const { data, isLoading, error } = useQuery<{ agents: Agent[] }>({
    queryKey: ['/v1/agents'],
  });

  const agents = data?.agents || [];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <h1 className="text-3xl font-semibold text-neutral-900 mb-4">Agent Management</h1>
          <p className="text-lg text-neutral-600 mb-6">
            Agents are automatically registered when they first submit audit logs to your Trasor account.
          </p>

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
        </div>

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
        )}
      </div>
    </div>
  );
}
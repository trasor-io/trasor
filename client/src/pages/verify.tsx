import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, ExternalLink, ArrowLeft, Shield } from "lucide-react";

interface AgentVerificationData {
  agent: {
    id: number;
    name: string;
    displayName: string;
    firstSeenAt: string;
    lastActiveAt: string;
  };
  verification: {
    isVerified: boolean;
    lastVerified: string | null;
    totalLogs: number;
    verifiedLogs: number;
    recentLogs: Array<{
      id: number;
      timestamp: string;
      action: string;
      verified: boolean;
    }>;
  };
}

export default function VerifyPage() {
  const { agentId } = useParams<{ agentId: string }>();

  const { data, isLoading, error } = useQuery<AgentVerificationData>({
    queryKey: ['/v1/verify-agent', agentId],
    queryFn: async () => {
      const response = await fetch(`/v1/verify-agent/${agentId}`);
      if (!response.ok) {
        throw new Error('Agent not found');
      }
      return response.json();
    },
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-neutral-900 mb-2">Agent Not Found</h2>
            <p className="text-neutral-600 mb-6">
              The agent "{agentId}" could not be found or has not been registered with Trasor.io.
            </p>
            <Link href="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Trasor.io
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { agent, verification } = data;
  const verificationPercentage = verification.totalLogs > 0 
    ? Math.round((verification.verifiedLogs / verification.totalLogs) * 100) 
    : 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-neutral-900">Agent Verification</h1>
                <p className="text-neutral-600">Public verification for {agent.displayName}</p>
              </div>
            </div>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Trasor.io
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Agent Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Agent Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-neutral-500">Agent ID</label>
                <p className="text-lg font-mono text-neutral-900">{agent.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-500">Display Name</label>
                <p className="text-lg text-neutral-900">{agent.displayName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-500">First Seen</label>
                <p className="text-neutral-900">
                  {new Date(agent.firstSeenAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-500">Last Active</label>
                <p className="text-neutral-900">
                  {new Date(agent.lastActiveAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Verification Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {verification.isVerified ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                <span>Verification Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <Badge 
                  className={`text-lg px-4 py-2 ${
                    verification.isVerified 
                      ? 'bg-green-500 hover:bg-green-600 text-white' 
                      : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  {verification.isVerified ? '✓ Verified' : '✗ Verification Failed'}
                </Badge>
                <p className="text-sm text-neutral-600 mt-2">
                  {verificationPercentage}% of audit logs verified
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-neutral-900">{verification.totalLogs}</p>
                  <p className="text-sm text-neutral-600">Total Logs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{verification.verifiedLogs}</p>
                  <p className="text-sm text-neutral-600">Verified</p>
                </div>
              </div>

              {verification.lastVerified && (
                <div>
                  <label className="text-sm font-medium text-neutral-500">Last Verified</label>
                  <p className="text-neutral-900">
                    {new Date(verification.lastVerified).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Audit Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {verification.recentLogs.length > 0 ? (
              <div className="space-y-3">
                {verification.recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                    <div>
                      <p className="font-medium text-neutral-900">{log.action}</p>
                      <p className="text-sm text-neutral-600">
                        {new Date(log.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <Badge variant={log.verified ? 'default' : 'destructive'}>
                      {log.verified ? '✓ Verified' : '✗ Failed'}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-600 text-center py-8">No recent audit activity found.</p>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 space-y-4">
          <p className="text-neutral-600">
            This verification is powered by Trasor.io's blockchain-like audit trail technology.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/docs">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                Learn More
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">
                Get Started with Trasor.io
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
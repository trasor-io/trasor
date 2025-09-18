import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Shield, 
  Lock, 
  CheckCircle, 
  AlertTriangle,
  FileText,
  Eye,
  EyeOff,
  Hash,
  Fingerprint,
  Key,
  Info,
  Download,
  RefreshCw,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AuditProof {
  proofId: string;
  timestamp: string;
  agentId: string;
  logCount: number;
  proofHash: string;
  merkleRoot: string;
  status: "valid" | "invalid" | "pending";
  verificationTime: number;
  metadata: {
    algorithm: string;
    treeDepth: number;
    leafCount: number;
  };
}

export default function ZeroKnowledgeProofs() {
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [verificationProofId, setVerificationProofId] = useState("");

  // Fetch ZK proofs
  const { data: proofsData, isLoading, refetch } = useQuery({
    queryKey: ['/v1/zk-proofs'],
    queryFn: async () => {
      // Mock data for ZK proofs
      return {
        proofs: [
          {
            proofId: "zkp_" + Math.random().toString(36).substr(2, 9),
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            agentId: "agent_alpha",
            logCount: 1247,
            proofHash: "0x7a8f9e3d2c5b1a4f6e8d2c5b9a3f7e1d4c6b8a2f5e9d3c7b1a5f4e8d2c6b9a3f",
            merkleRoot: "0x5e9d3c7b1a5f4e8d2c6b9a3f7a8f9e3d2c5b1a4f6e8d2c5b9a3f7e1d4c6b8a2f",
            status: "valid",
            verificationTime: 245,
            metadata: {
              algorithm: "SHA-256 Merkle Tree",
              treeDepth: 11,
              leafCount: 1247
            }
          },
          {
            proofId: "zkp_" + Math.random().toString(36).substr(2, 9),
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            agentId: "agent_beta",
            logCount: 892,
            proofHash: "0x3f7e1d4c6b8a2f5e9d3c7b1a5f4e8d2c6b9a3f7a8f9e3d2c5b1a4f6e8d2c5b9a",
            merkleRoot: "0x8d2c6b9a3f7a8f9e3d2c5b1a4f6e8d2c5b9a3f7e1d4c6b8a2f5e9d3c7b1a5f4e",
            status: "valid",
            verificationTime: 198,
            metadata: {
              algorithm: "SHA-256 Merkle Tree",
              treeDepth: 10,
              leafCount: 892
            }
          },
          {
            proofId: "zkp_" + Math.random().toString(36).substr(2, 9),
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            agentId: "agent_gamma",
            logCount: 567,
            proofHash: "0x1a4f6e8d2c5b9a3f7e1d4c6b8a2f5e9d3c7b1a5f4e8d2c6b9a3f7a8f9e3d2c5b",
            merkleRoot: "0x2c5b9a3f7e1d4c6b8a2f5e9d3c7b1a5f4e8d2c6b9a3f7a8f9e3d2c5b1a4f6e8d",
            status: "valid",
            verificationTime: 156,
            metadata: {
              algorithm: "SHA-256 Merkle Tree",
              treeDepth: 10,
              leafCount: 567
            }
          }
        ] as AuditProof[],
        stats: {
          totalProofs: 127,
          validProofs: 125,
          invalidProofs: 2,
          averageVerificationTime: 189,
          totalLogsProven: 45678
        }
      };
    }
  });

  // Generate proof mutation
  const generateProofMutation = useMutation({
    mutationFn: async (agentId: string) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      return {
        proofId: "zkp_" + Math.random().toString(36).substr(2, 9),
        message: "Zero-knowledge proof generated successfully"
      };
    },
    onSuccess: (data) => {
      toast({
        title: "Proof Generated",
        description: `Proof ID: ${data.proofId}`,
      });
      refetch();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate proof",
        variant: "destructive"
      });
    }
  });

  // Verify proof mutation
  const verifyProofMutation = useMutation({
    mutationFn: async (proofId: string) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        valid: true,
        verificationTime: 234,
        details: "Proof verified successfully. All audit logs are intact and unmodified."
      };
    },
    onSuccess: (data) => {
      toast({
        title: "Verification Complete",
        description: data.details,
      });
    },
    onError: () => {
      toast({
        title: "Verification Failed",
        description: "Unable to verify proof",
        variant: "destructive"
      });
    }
  });

  const proofs = proofsData?.proofs || [];
  const stats = proofsData?.stats;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">
            Zero-Knowledge Audit Proofs
          </h1>
          <p className="text-neutral-600">
            Verify audit log integrity without exposing sensitive business logic
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Info Alert */}
      <Alert>
        <Lock className="w-4 h-4" />
        <AlertDescription>
          <strong>Privacy-Preserving Verification:</strong> Zero-knowledge proofs allow third parties to verify 
          your audit logs are complete and unmodified without accessing the actual log content. 
          Perfect for regulatory compliance in finance and healthcare.
        </AlertDescription>
      </Alert>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Total Proofs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-neutral-900">
              {stats?.totalProofs || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Generated to date
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Valid Proofs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {stats?.validProofs || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Successfully verified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Invalid Proofs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              {stats?.invalidProofs || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Failed verification
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Avg. Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-neutral-900">
              {stats?.averageVerificationTime || 0}ms
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Processing time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Logs Proven
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-neutral-900">
              {stats?.totalLogsProven?.toLocaleString() || 0}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Total entries covered
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="proofs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="proofs">Generated Proofs</TabsTrigger>
          <TabsTrigger value="generate">Generate New Proof</TabsTrigger>
          <TabsTrigger value="verify">Verify Proof</TabsTrigger>
        </TabsList>

        {/* Generated Proofs Tab */}
        <TabsContent value="proofs">
          <Card>
            <CardHeader>
              <CardTitle>Recent Zero-Knowledge Proofs</CardTitle>
              <CardDescription>
                Cryptographic proofs of audit log integrity without revealing content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {proofs.map(proof => (
                  <div key={proof.proofId} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Fingerprint className="w-4 h-4 text-neutral-500" />
                          <span className="font-mono text-sm text-neutral-700">
                            {proof.proofId}
                          </span>
                          <Badge variant={proof.status === "valid" ? "default" : "destructive"}>
                            {proof.status === "valid" && <CheckCircle className="w-3 h-3 mr-1" />}
                            {proof.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-neutral-600">
                          <span>Agent: <strong>{proof.agentId}</strong></span>
                          <span>{proof.logCount} logs proven</span>
                          <span>{proof.verificationTime}ms verification</span>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(proof.proofHash)}
                      >
                        <Hash className="w-3 h-3 mr-1" />
                        Copy Hash
                      </Button>
                    </div>

                    <div className="bg-gray-50 rounded p-3 space-y-2">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-neutral-500">Merkle Root:</span>
                          <p className="font-mono text-xs mt-1 break-all">{proof.merkleRoot}</p>
                        </div>
                        <div>
                          <span className="text-neutral-500">Proof Hash:</span>
                          <p className="font-mono text-xs mt-1 break-all">{proof.proofHash}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-xs text-neutral-500">
                          Generated: {new Date(proof.timestamp).toLocaleString()}
                        </span>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setVerificationProofId(proof.proofId);
                              verifyProofMutation.mutate(proof.proofId);
                            }}
                          >
                            <Shield className="w-3 h-3 mr-1" />
                            Verify
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Download className="w-3 h-3 mr-1" />
                            Export
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Generate Proof Tab */}
        <TabsContent value="generate">
          <Card>
            <CardHeader>
              <CardTitle>Generate Zero-Knowledge Proof</CardTitle>
              <CardDescription>
                Create a cryptographic proof of your audit logs without revealing their content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="agent">Select Agent</Label>
                <select
                  id="agent"
                  className="w-full px-3 py-2 border rounded-lg"
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                >
                  <option value="">Choose an agent...</option>
                  <option value="agent_alpha">agent_alpha</option>
                  <option value="agent_beta">agent_beta</option>
                  <option value="agent_gamma">agent_gamma</option>
                  <option value="all">All Agents</option>
                </select>
              </div>

              <Alert>
                <Info className="w-4 h-4" />
                <AlertDescription>
                  This will generate a Merkle tree proof of all audit logs for the selected agent. 
                  The proof can be shared with auditors or regulators to verify data integrity 
                  without exposing log content.
                </AlertDescription>
              </Alert>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-medium text-neutral-900 mb-2">What's Included in the Proof:</h4>
                <ul className="space-y-1 text-sm text-neutral-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <span>Merkle root hash of all audit logs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <span>Cryptographic proof of log count and completeness</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <span>Timestamp and chain verification data</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <EyeOff className="w-4 h-4 text-blue-600 mt-0.5" />
                    <span>No actual log content or business data exposed</span>
                  </li>
                </ul>
              </div>

              <Button 
                className="w-full"
                onClick={() => generateProofMutation.mutate(selectedAgent)}
                disabled={!selectedAgent || generateProofMutation.isPending}
              >
                {generateProofMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating Proof...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Generate Zero-Knowledge Proof
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Verify Proof Tab */}
        <TabsContent value="verify">
          <Card>
            <CardHeader>
              <CardTitle>Verify Zero-Knowledge Proof</CardTitle>
              <CardDescription>
                Verify a proof to confirm audit log integrity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="proofId">Proof ID</Label>
                <Input
                  id="proofId"
                  placeholder="Enter proof ID (e.g., zkp_abc123def)"
                  value={verificationProofId}
                  onChange={(e) => setVerificationProofId(e.target.value)}
                />
              </div>

              <Alert>
                <Key className="w-4 h-4" />
                <AlertDescription>
                  Enter a proof ID to verify its validity. This confirms that the audit logs 
                  covered by the proof are complete and unmodified.
                </AlertDescription>
              </Alert>

              <Button 
                className="w-full"
                onClick={() => verifyProofMutation.mutate(verificationProofId)}
                disabled={!verificationProofId || verifyProofMutation.isPending}
              >
                {verifyProofMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Verify Proof
                  </>
                )}
              </Button>

              {verifyProofMutation.isSuccess && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription>
                    <strong>Proof Valid!</strong> The audit logs are verified to be complete and unmodified. 
                    Verification completed in {verifyProofMutation.data?.verificationTime}ms.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
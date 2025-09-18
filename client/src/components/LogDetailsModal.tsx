import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, Clock, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { AuditLog } from "@shared/schema";

interface LogDetailsModalProps {
  log: AuditLog | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function LogDetailsModal({ log, isOpen, onClose }: LogDetailsModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!log) return null;

  const getStatusBadge = (status: string | null) => {
    if (status === "success") {
      return (
        <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Success
        </Badge>
      );
    }
    if (status === "failure") {
      return (
        <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Failure
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="bg-gray-50 text-gray-700 border-gray-200">
        <Clock className="w-3 h-3 mr-1" />
        Unknown
      </Badge>
    );
  };

  const getVerificationBadge = (verified: boolean) => {
    if (verified) {
      return (
        <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Verified
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200">
        <Clock className="w-3 h-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatJsonData = (data: string | null) => {
    if (!data) return "No data";
    try {
      const parsed = JSON.parse(data);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return data;
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Audit Log Details</DialogTitle>
          <DialogDescription>
            View comprehensive details for this audit log entry including verification status, chain integrity, and metadata.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Agent ID</label>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm text-gray-900 font-mono bg-gray-50 px-2 py-1 rounded">
                  {log.agentId}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(log.agentId, 'agentId')}
                >
                  {copiedField === 'agentId' ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-600">Action</label>
              <p className="text-sm text-gray-900 mt-1 bg-gray-50 px-2 py-1 rounded">
                {log.action}
              </p>
            </div>
          </div>

          {/* Status and Verification */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Status</label>
              <div className="mt-1">
                {getStatusBadge(log.status)}
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-600">Verification State</label>
              <div className="mt-1">
                {getVerificationBadge(log.verified)}
              </div>
            </div>
          </div>

          {/* Timestamp */}
          <div>
            <label className="text-sm font-medium text-gray-600">Timestamp</label>
            <p className="text-sm text-gray-900 mt-1 bg-gray-50 px-2 py-1 rounded font-mono">
              {formatTimestamp(log.timestamp.toString())}
            </p>
          </div>

          <Separator />

          {/* Data Payload */}
          <div>
            <label className="text-sm font-medium text-gray-600">Data Payload</label>
            <div className="mt-1 relative">
              <pre className="text-xs text-gray-900 bg-gray-50 p-3 rounded border overflow-x-auto max-h-48">
                {formatJsonData(log.data)}
              </pre>
              {log.data && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(log.data || '', 'data')}
                >
                  {copiedField === 'data' ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
              )}
            </div>
          </div>

          <Separator />

          {/* Hash Information */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Hash</label>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-gray-900 font-mono bg-gray-50 px-2 py-1 rounded break-all">
                  {log.hash}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(log.hash, 'hash')}
                >
                  {copiedField === 'hash' ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>
            
            {log.previousHash && (
              <div>
                <label className="text-sm font-medium text-gray-600">Previous Hash</label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-gray-900 font-mono bg-gray-50 px-2 py-1 rounded break-all">
                    {log.previousHash}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(log.previousHash || '', 'previousHash')}
                  >
                    {copiedField === 'previousHash' ? (
                      <Check className="w-3 h-3 text-green-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
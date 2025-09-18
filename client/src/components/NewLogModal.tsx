import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useMutation } from "@tanstack/react-query";
import { authenticatedApiRequest, queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { sanitizeUserInput } from "@/lib/security";
import { useAuth } from "@/hooks/use-auth";

interface NewLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function NewLogModal({ open, onOpenChange }: NewLogModalProps) {
  const [agentId, setAgentId] = useState("");
  const [action, setAction] = useState("");
  const [dataJson, setDataJson] = useState("");
  const { user } = useAuth();

  const createLogMutation = useMutation({
    mutationFn: (data: { agentId: string; action: string; data?: string }) => {
      if (!user?.apiKey) {
        throw new Error("API key is required to create logs");
      }
      return authenticatedApiRequest('POST', '/v1/logs', user.apiKey, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Audit log created successfully.",
      });
      // Invalidate all queries that start with '/v1/logs' (prefix matching)
      queryClient.invalidateQueries({ 
        queryKey: ['/v1/logs'],
        exact: false 
      });
      queryClient.invalidateQueries({ queryKey: ['/v1/stats'] });
      
      // Force refetch to ensure immediate update
      queryClient.refetchQueries({ 
        queryKey: ['/v1/logs'],
        exact: false 
      });
      onOpenChange(false);
      // Reset form
      setAgentId("");
      setAction("");
      setDataJson("");
    },
    onError: (error: any) => {
      let errorMessage = "Failed to create audit log. Please try again.";
      
      if (error.message.includes("API key is required")) {
        errorMessage = "API key is required. Please generate an API key in Settings first.";
      } else if (error.message.includes("Unauthorized")) {
        errorMessage = "Invalid API key. Please check your API key in Settings.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if user has API key
    if (!user?.apiKey) {
      toast({
        title: "API Key Required",
        description: "Please generate an API key in Settings before creating logs.",
        variant: "destructive",
      });
      return;
    }
    
    // Validate JSON if provided
    if (dataJson) {
      try {
        JSON.parse(dataJson);
      } catch {
        toast({
          title: "Invalid JSON",
          description: "Please enter valid JSON in the data field.",
          variant: "destructive",
        });
        return;
      }
    }

    createLogMutation.mutate({
      agentId: sanitizeUserInput(agentId),
      action: sanitizeUserInput(action),
      data: dataJson ? sanitizeUserInput(dataJson) : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        aria-labelledby="new-log-modal-title"
        aria-describedby="new-log-modal-description"
      >
        <DialogHeader>
          <DialogTitle id="new-log-modal-title">Create New Audit Log</DialogTitle>
          <DialogDescription id="new-log-modal-description">
            Add a new entry to the audit trail. This will be hashed and linked to the chain.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4" aria-labelledby="new-log-modal-title">
          <div className="space-y-2">
            <Label htmlFor="agentId">Agent ID</Label>
            <Input
              id="agentId"
              placeholder="e.g., Agent-123"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              required
              aria-describedby="agentId-help"
            />
            <p id="agentId-help" className="text-xs text-neutral-500">
              Unique identifier for the AI agent performing this action
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="action">Action</Label>
            <Select value={action} onValueChange={setAction} required>
              <SelectTrigger id="action" aria-describedby="action-help">
                <SelectValue placeholder="Select an action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="API call">API call</SelectItem>
                <SelectItem value="File upload">File upload</SelectItem>
                <SelectItem value="Data processing">Data processing</SelectItem>
                <SelectItem value="User authentication">User authentication</SelectItem>
                <SelectItem value="Custom action">Custom action</SelectItem>
              </SelectContent>
            </Select>
            <p id="action-help" className="text-xs text-neutral-500">
              Type of action performed by the agent
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="data">Data (JSON, optional)</Label>
            <Textarea
              id="data"
              placeholder='{"key": "value"}'
              value={dataJson}
              onChange={(e) => setDataJson(e.target.value)}
              rows={4}
              aria-describedby="data-help"
            />
            <p id="data-help" className="text-xs text-neutral-500">
              Additional data in JSON format. Leave empty if not needed.
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createLogMutation.isPending}>
              {createLogMutation.isPending ? "Creating..." : "Create Log"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
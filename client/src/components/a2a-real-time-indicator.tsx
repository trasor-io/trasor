import { Badge } from "@/components/ui/badge";
import { WifiOff } from "lucide-react";

export function A2ARealTimeIndicator() {
  // WebSocket disabled - using HTTP polling instead
  return (
    <div className="flex items-center gap-2">
      <Badge variant="secondary" className="flex items-center gap-1">
        <WifiOff className="w-3 h-3" />
        HTTP Polling
      </Badge>
    </div>
  );
}
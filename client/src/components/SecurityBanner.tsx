import { Shield, AlertTriangle, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface SecurityBannerProps {
  isHTTPS: boolean;
  hasCSP: boolean;
  className?: string;
}

export function SecurityBanner({ isHTTPS, hasCSP, className }: SecurityBannerProps) {
  const securityScore = (isHTTPS ? 1 : 0) + (hasCSP ? 1 : 0);
  
  if (securityScore === 2) {
    return (
      <Alert className={`border-green-200 bg-green-50 ${className}`}>
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="font-medium">Secure Connection</span>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              HTTPS + CSP Protected
            </Badge>
          </div>
        </AlertDescription>
      </Alert>
    );
  }
  
  return (
    <Alert className="border-yellow-200 bg-yellow-50">
      <AlertTriangle className="h-4 w-4 text-yellow-600" />
      <AlertDescription className="text-yellow-800">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          <span className="font-medium">Security Notice</span>
          {!isHTTPS && (
            <Badge variant="destructive" className="bg-red-100 text-red-800">
              Insecure Connection
            </Badge>
          )}
          {!hasCSP && (
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
              Limited Protection
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm">
          {!isHTTPS && "This connection is not encrypted. "}
          {!hasCSP && "Content security policies are not fully enforced. "}
          For production use, ensure HTTPS and proper security headers are enabled.
        </p>
      </AlertDescription>
    </Alert>
  );
}
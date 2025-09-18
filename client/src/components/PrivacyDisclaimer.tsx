import { Shield } from "lucide-react";
import { Link } from "wouter";

interface PrivacyDisclaimerProps {
  variant?: "compact" | "banner" | "footer";
  className?: string;
}

export function PrivacyDisclaimer({ variant = "compact", className = "" }: PrivacyDisclaimerProps) {
  const baseClasses = "flex items-center gap-2 text-sm";
  
  if (variant === "banner") {
    return (
      <div className={`inline-flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-2 ${className}`}>
        <Shield className="w-4 h-4 text-green-600" />
        <span className="text-green-800 font-medium text-sm">Privacy by Design</span>
        <Link href="/privacy-policy" title="Trasor.io Privacy Policy - How we protect your data">
          <span className="text-green-600 hover:text-green-800 text-xs underline cursor-pointer ml-1">
            Policy
          </span>
        </Link>
      </div>
    );
  }
  
  if (variant === "footer") {
    return (
      <div className={`border-t border-neutral-200 pt-4 ${className}`}>
        <div className={`${baseClasses} text-neutral-600 justify-center`}>
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-center">
            Trasor.io does not store, share, or sell any user data. All requests are ephemeral and are processed securely. We respect your privacy.
          </span>
        </div>
        <div className="text-center mt-2">
          <Link href="/privacy-policy">
            <span className="text-green-600 hover:text-green-800 text-sm underline cursor-pointer">
              Privacy Policy
            </span>
          </Link>
        </div>
      </div>
    );
  }
  
  // Default compact variant
  return (
    <div className={`${baseClasses} text-neutral-600 ${className}`}>
      <Shield className="w-4 h-4 text-green-600" />
      <span className="text-sm">
        Trasor.io does not store, share, or sell any user data. All requests are ephemeral and processed securely.{" "}
        <Link href="/privacy-policy">
          <span className="text-green-600 hover:text-green-800 underline cursor-pointer">
            Privacy Policy
          </span>
        </Link>
      </span>
    </div>
  );
}
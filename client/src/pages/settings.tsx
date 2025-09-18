import { ArrowLeft, Copy, RefreshCw, Download, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { validateApiKeyFormat, sanitizeUserInput, SecureStorage } from "@/lib/security";
import { PrivacyDisclaimer } from "@/components/PrivacyDisclaimer";
import { useAuth } from "@/hooks/use-auth";

export default function Settings() {
  const { user, isLoading } = useAuth();
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { toast } = useToast();
  
  // Get current API key from authenticated user
  const apiKey = user?.apiKey || null;
  const maskedApiKey = apiKey ? `${apiKey.substring(0, 20)}************` : "No API key generated";

  const handleCopyApiKey = async () => {
    if (apiKey && validateApiKeyFormat(apiKey)) {
      try {
        await navigator.clipboard.writeText(apiKey);
        toast({
          title: "API Key Copied",
          description: "Your API key has been copied securely to the clipboard.",
        });
      } catch (error) {
        // Fallback for browsers that don't support clipboard API
        const textArea = document.createElement('textarea');
        textArea.value = apiKey;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        toast({
          title: "API Key Copied",
          description: "Your API key has been copied to the clipboard.",
        });
      }
    } else {
      toast({
        title: "Invalid API Key",
        description: "Cannot copy invalid API key format.",
        variant: "destructive"
      });
    }
  };

  const handleRegenerateApiKey = async () => {
    setIsRegenerating(true);
    
    try {
      const response = await fetch('/v1/user/api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session authentication
      });
      
      if (response.ok) {
        const data = await response.json();
        // Force a refetch of user data to get the updated API key
        window.location.reload();
        toast({
          title: "API Key Regenerated",
          description: "Your new API key has been generated successfully.",
        });
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.message || "Failed to regenerate API key. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while regenerating the API key.",
        variant: "destructive",
      });
    } finally {
      setIsRegenerating(false);
    }
  };
  if (isLoading) {
    return (
      <TooltipProvider>
        <div className="w-full">
          <div className="bg-white border-b border-neutral-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="pl-12 md:pl-0">
                <h1 className="text-2xl font-semibold text-neutral-900">Settings</h1>
                <p className="text-sm text-neutral-600 mt-1">Loading your settings...</p>
              </div>
            </div>
          </div>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="animate-pulse space-y-6">
              <div className="h-48 bg-gray-200 rounded-lg"></div>
              <div className="h-48 bg-gray-200 rounded-lg"></div>
              <div className="h-48 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  if (!user) {
    return (
      <TooltipProvider>
        <div className="w-full">
          <div className="bg-white border-b border-neutral-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="pl-12 md:pl-0">
                <h1 className="text-2xl font-semibold text-neutral-900">Settings</h1>
                <p className="text-sm text-neutral-600 mt-1">Please sign in to access settings</p>
              </div>
            </div>
          </div>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-neutral-600 mb-4">You need to be signed in to access your settings.</p>
                <Link href="/login">
                  <Button>Sign In</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className="w-full">
        {/* Page Header */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="pl-12 md:pl-0">
              <h1 className="text-2xl font-semibold text-neutral-900">Settings</h1>
              <p className="text-sm text-neutral-600 mt-1">
                Manage your account, team, and preferences
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="space-y-6">
          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="display-name">Display Name</Label>
                <Input 
                  id="display-name" 
                  placeholder="John Doe" 
                  defaultValue={user?.fullName || user?.email || ""} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="john@example.com" 
                  defaultValue={user?.email || ""} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select defaultValue="utc">
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utc">UTC</SelectItem>
                    <SelectItem value="est">Eastern Time</SelectItem>
                    <SelectItem value="pst">Pacific Time</SelectItem>
                    <SelectItem value="cst">Central Time</SelectItem>
                    <SelectItem value="mst">Mountain Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* API Credentials */}
          <Card>
            <CardHeader>
              <CardTitle>API Credentials</CardTitle>
              <CardDescription>Manage your API access keys</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                <p className="text-sm text-primary">
                  Your API key authenticates your requests and identifies your account for usage and billing. 
                  You can regenerate this key at any time to revoke previous access.
                  View our <a href="/api-docs" title="Trasor.io API Documentation - Complete developer reference" className="text-primary hover:text-primary/90 underline font-medium">API documentation</a> for integration guides.
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>API Key</Label>
                <div className="flex space-x-2">
                  <Input 
                    readOnly 
                    value={maskedApiKey} 
                    className="font-mono bg-neutral-50"
                  />
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleCopyApiKey}
                    disabled={!apiKey}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-neutral-500">Use this key in the Authorization header as: Bearer {maskedApiKey}</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4 border border-neutral-200">
                <h4 className="text-sm font-medium text-neutral-700 mb-2">Usage Limits by Plan</h4>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Free</p>
                    <p className="text-neutral-600">500 logs/month</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Pro</p>
                    <p className="text-neutral-600">20,000 logs/month</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Scale</p>
                    <p className="text-neutral-600">100,000 logs/month</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={handleRegenerateApiKey}
                    disabled={isRegenerating}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
                    Regenerate API Key
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-neutral-400 hover:text-neutral-600 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-sm">
                        For security, only one API key can be active at a time. 
                        Regenerating will immediately revoke access for any applications using the current key.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-xs text-neutral-500">
                  ⚠️ Regenerating will immediately invalidate your current key. Only one API key is active per account at a time.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Team Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Team Settings</CardTitle>
              <CardDescription>Manage your team and collaboration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="team-name">Team Name</Label>
                <Input id="team-name" placeholder="My Team" defaultValue="Demo Team" />
              </div>
              <div className="space-y-2">
                <Label>Team Members</Label>
                <div className="rounded-lg border border-neutral-200 p-4 bg-muted">
                  <p className="text-sm text-neutral-600">Team member management coming soon</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Configure how you receive updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weekly-summary">Weekly Activity Summary</Label>
                  <p className="text-sm text-neutral-500">Receive a weekly digest of audit activity</p>
                </div>
                <Switch id="weekly-summary" />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="audit-alerts">Audit Failure Alerts</Label>
                  <p className="text-sm text-neutral-500">Get notified when chain verification fails</p>
                </div>
                <Switch id="audit-alerts" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Compliance Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Compliance Settings</CardTitle>
              <CardDescription>Audit readiness and compliance tools</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-neutral-200 p-4 bg-neutral-50">
                <p className="text-sm text-neutral-600 mb-3">
                  <a href="https://www.aicpa.org/topic/audit-assurance/audit-and-assurance-greater-than-soc-2" title="SOC 2 compliance information" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">SOC 2</a> / <a href="https://www.iso.org/isoiec-27001-information-security.html" title="ISO 27001 information security standard" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">ISO27001</a> audit readiness features coming soon.
                  Contact our <a href="/support" title="Trasor.io Support - Get help with compliance requirements" className="text-primary hover:text-primary/80 underline">support team</a> for compliance assistance.
                </p>
                <Button variant="outline" disabled>
                  <Download className="w-4 h-4 mr-2" />
                  Export audit logs for auditors
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Privacy Disclaimer */}
        <div className="mt-8 px-6">
          <PrivacyDisclaimer variant="compact" className="justify-center" />
        </div>
      </div>
    </div>
    </TooltipProvider>
  );
}
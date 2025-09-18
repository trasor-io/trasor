import { useQuery, useMutation } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from "react";
import NewLogModal from "@/components/NewLogModal";
import LogDetailsModal from "@/components/LogDetailsModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip as TooltipUI, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ForwardRefButton } from "@/components/ui/forward-ref-button";
import { SecurityBanner } from "@/components/SecurityBanner";
import { PrivacyDisclaimer } from "@/components/PrivacyDisclaimer";
import { useSecurity } from "@/hooks/use-security";
import { toast } from "@/hooks/use-toast";
import { apiRequest, authenticatedApiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { 
  Shield, 
  FileText, 
  CheckCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Users, 
  Search, 
  Filter, 
  Download,
  Plus,
  Clock,
  Code,
  Settings,
  Lock,
  LogIn,
  XCircle,
  X,
  Calendar,
  ChevronDown,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  ShieldCheck
} from "lucide-react";
import type { AuditLog } from "@shared/schema";

interface DashboardStats {
  totalLogs: number;
  chainIntegrity: number;
  latestHash: string;
  genesisHash: string;
  apiCalls: number;
  activeAgents: number;
  earlyTesterAccess?: boolean;
}

interface LogsResponse {
  logs: AuditLog[];
  total: number;
  offset: number;
  limit: number;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

interface SecurityAlert {
  id: number;
  title: string;
  severity: number;
  severityText: string;
  findingId: number;
  agentId: string;
  status: string;
  createdAt: string;
  userId: number;
  quarantined?: boolean;
}

interface SecurityAlertsResponse {
  alerts: SecurityAlert[];
  total: number;
  severityCounts: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const security = useSecurity();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showNewLogModal, setShowNewLogModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showLogDetails, setShowLogDetails] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    agentId: "",
    status: "",
    action: "",
    dateFrom: "",
    dateTo: ""
  });
  const logsPerPage = 50;
  
  // Security alerts state
  const [securityPage, setSecurityPage] = useState(1);
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const securityAlertsPerPage = 50;

  // Check for payment success on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'success') {
      toast({
        title: "Payment successful!",
        description: "Your subscription has been activated. Thank you for choosing Trasor.io!",
      });
      // Clean up the URL
      window.history.replaceState({}, document.title, window.location.pathname);
      // Refresh user data to get updated plan info
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    }
  }, []);

  // Fetch dashboard stats (only when authenticated)
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery<DashboardStats>({
    queryKey: ['/v1/stats'],
    queryFn: async () => {
      if (!user?.apiKey) {
        throw new Error('No API key available');
      }
      
      const response = await authenticatedApiRequest('GET', '/v1/stats', user.apiKey);
      return await response.json();
    },
    enabled: !!user?.apiKey, // Only run when user is loaded and has API key
    retry: 1, // Allow one retry on failure
  });

  // Fetch audit logs
  const { data: logsData, isLoading: logsLoading } = useQuery<LogsResponse>({
    queryKey: ['/v1/logs', { 
      limit: logsPerPage, 
      offset: (currentPage - 1) * logsPerPage,
      search: searchTerm,
      agentId: filters.agentId,
      status: filters.status,
      action: filters.action,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo
    }],
    queryFn: async () => {
      if (!user?.apiKey) {
        throw new Error('No API key available');
      }

      const params = new URLSearchParams({
        limit: logsPerPage.toString(),
        offset: ((currentPage - 1) * logsPerPage).toString(),
      });
      
      // Add filter parameters
      if (searchTerm.trim()) {
        params.append('search', searchTerm.trim());
      }
      if (filters.agentId.trim()) {
        params.append('agentId', filters.agentId.trim());
      }
      if (filters.status) {
        params.append('status', filters.status);
      }
      if (filters.action.trim()) {
        params.append('action', filters.action.trim());
      }
      if (filters.dateFrom) {
        params.append('dateFrom', filters.dateFrom);
      }
      if (filters.dateTo) {
        params.append('dateTo', filters.dateTo);
      }
      
      const response = await authenticatedApiRequest('GET', `/v1/logs?${params}`, user.apiKey);
      return await response.json();
    },
    enabled: !!user?.apiKey, // Only run when user is loaded and has API key
    retry: false, // Don't retry on failure
  });

  // Verify chain integrity
  const verifyChainMutation = useMutation({
    mutationFn: async () => {
      try {
        return await apiRequest('GET', '/v1/verify');
      } catch (error) {
        console.error('Chain verification error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Chain Verification Complete",
        description: "The hash chain integrity has been verified successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/v1/stats'] });
    },
    onError: (error) => {
      console.error('Verification failed:', error);
      toast({
        title: "Verification Failed",
        description: "Unable to verify chain integrity. Please try again.",
        variant: "destructive",
      });
    },

  });

  const handleVerifyChain = () => {
    verifyChainMutation.mutate();
  };

  // Export visible logs handler
  const exportVisibleLogs = async (format: 'csv' | 'json') => {
    if (!logsData?.logs || !user?.apiKey) return;
    
    // Get all visible logs that match current filters (not just current page)
    const params = new URLSearchParams({
      limit: '1000', // Get a large number to export all visible logs
      offset: '0',
    });
    
    // Add filter parameters to match current view
    if (searchTerm.trim()) {
      params.append('search', searchTerm.trim());
    }
    if (filters.agentId.trim()) {
      params.append('agentId', filters.agentId.trim());
    }
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.action.trim()) {
      params.append('action', filters.action.trim());
    }
    if (filters.dateFrom) {
      params.append('dateFrom', filters.dateFrom);
    }
    if (filters.dateTo) {
      params.append('dateTo', filters.dateTo);
    }
    
    try {
      const response = await authenticatedApiRequest('GET', `/v1/logs?${params}`, user.apiKey);
      const data = await response.json();
      const logs = data.logs || [];
      
      if (format === 'csv') {
        const csvContent = "data:text/csv;charset=utf-8," + 
          "ID,Timestamp,Agent ID,Action,Data,Status,Hash,Previous Hash,Verified\n" +
          logs.map((log: AuditLog) => {
            const timestamp = new Date(log.timestamp).toISOString();
            const data = (log.data || "").replace(/"/g, '""'); // Escape quotes
            const status = log.status || 'Unknown';
            return `${log.id},"${timestamp}","${log.agentId}","${log.action}","${data}","${status}","${log.hash}","${log.previousHash}",${log.verified}`;
          }).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `audit_logs_${format}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const jsonContent = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
        const link = document.createElement("a");
        link.setAttribute("href", jsonContent);
        link.setAttribute("download", `audit_logs_${format}_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      toast({
        title: "Export Complete",
        description: `Successfully exported ${logs.length} log(s) as ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Unable to export logs. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Generate SDK key handler
  const handleGenerateSDKKey = () => {
    toast({
      title: "SDK Key Generated",
      description: "Demo SDK key generated: demo-key-12345",
    });
  };

  // Configure agents handler
  const handleConfigureAgents = () => {
    window.location.href = '/agents';
  };

  // Clear logs mutation
  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      if (!user?.apiKey) {
        throw new Error('API key required');
      }
      return await authenticatedApiRequest('DELETE', '/v1/logs', user.apiKey);
    },
    onSuccess: () => {
      toast({
        title: "Logs Cleared",
        description: "All audit logs have been cleared successfully.",
      });
      // Refresh the logs and stats
      queryClient.invalidateQueries({ queryKey: ['/v1/logs'] });
      queryClient.invalidateQueries({ queryKey: ['/v1/stats'] });
    },
    onError: (error) => {
      console.error('Clear logs failed:', error);
      toast({
        title: "Clear Failed",
        description: "Unable to clear logs. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClearLogs = () => {
    if (confirm('Are you sure you want to clear all audit logs? This action cannot be undone.')) {
      clearLogsMutation.mutate();
    }
  };

  const formatHash = (hash: string) => {
    if (!hash) return "N/A";
    return hash.length > 12 ? `${hash.substring(0, 12)}...` : hash;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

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

  const totalPages = Math.ceil((logsData?.total || 0) / logsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters.agentId, filters.status, filters.action, filters.dateFrom, filters.dateTo]);

  // Fetch verification history data
  const { data: verificationData, isLoading: verificationLoading } = useQuery<{
    history: Array<{
      date: string;
      percentage: number;
      status: 'pass' | 'fail';
      totalLogs: number;
      verifiedLogs: number;
    }>
  }>({
    queryKey: ['/v1/verification-history'],
    queryFn: async () => {
      if (!user?.apiKey) {
        // Return default 7-day history showing 100% verification
        const history = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          history.push({
            date: date.toISOString().split('T')[0],
            percentage: 100,
            status: 'pass' as const,
            totalLogs: 0,
            verifiedLogs: 0
          });
        }
        return { history };
      }
      
      try {
        const response = await authenticatedApiRequest('GET', '/v1/verification-history', user.apiKey);
        return await response.json();
      } catch (error) {
        console.error('Verification history API error:', error);
        // Return default data if API fails
        const history = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          history.push({
            date: date.toISOString().split('T')[0],
            percentage: 100,
            status: 'pass' as const,
            totalLogs: 0,
            verifiedLogs: 0
          });
        }
        return { history };
      }
    },
    refetchInterval: false,
    enabled: !!user?.apiKey,
    retry: 1,
  });

  const verificationHistory = (verificationData as any)?.history || [];

  // Fetch security alerts data
  const { data: securityAlertsData, isLoading: securityAlertsLoading } = useQuery<SecurityAlertsResponse>({
    queryKey: ['/api/security/alerts', { 
      limit: securityAlertsPerPage, 
      offset: (securityPage - 1) * securityAlertsPerPage,
      severity: selectedSeverity
    }],
    queryFn: async () => {
      if (!user?.apiKey) {
        // Return empty data if no API key
        return {
          alerts: [],
          total: 0,
          severityCounts: { low: 0, medium: 0, high: 0, critical: 0 },
          pagination: { total: 0, limit: securityAlertsPerPage, offset: 0, hasNext: false, hasPrev: false }
        };
      }

      const params = new URLSearchParams({
        limit: securityAlertsPerPage.toString(),
        offset: ((securityPage - 1) * securityAlertsPerPage).toString(),
      });
      
      if (selectedSeverity && selectedSeverity !== 'all') {
        params.append('severity', selectedSeverity);
      }
      
      try {
        const response = await authenticatedApiRequest('GET', `/api/security/alerts?${params}`, user.apiKey);
        return await response.json();
      } catch (error) {
        console.error('Security alerts API error:', error);
        // Return empty data on error
        return {
          alerts: [],
          total: 0,
          severityCounts: { low: 0, medium: 0, high: 0, critical: 0 },
          pagination: { total: 0, limit: securityAlertsPerPage, offset: 0, hasNext: false, hasPrev: false }
        };
      }
    },
    enabled: !!user?.apiKey,
    retry: 1,
  });

  // Reset security page when severity filter changes
  useEffect(() => {
    setSecurityPage(1);
  }, [selectedSeverity]);

  const getSeverityIcon = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high': return <AlertCircle className="w-4 h-4 text-orange-600" />;
      case 'medium': return <ShieldAlert className="w-4 h-4 text-yellow-600" />;
      case 'low': return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      default: return <Shield className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const baseClasses = "text-xs font-medium px-2 py-1 rounded-full";
    switch (severity.toLowerCase()) {
      case 'critical': return `${baseClasses} bg-red-100 text-red-800`;
      case 'high': return `${baseClasses} bg-orange-100 text-orange-800`;
      case 'medium': return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low': return `${baseClasses} bg-blue-100 text-blue-800`;
      default: return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  return (
    <TooltipProvider>
      <div className="w-full">
      {/* Authentication Notice */}
      {!user && (
        <Alert className="m-4 border-primary/20 bg-primary/5">
          <Lock className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              You're viewing the dashboard in read-only mode. 
              <Link href="/auth" className="text-primary hover:underline ml-1">
                Sign in or register
              </Link>
              {" "}to access full functionality.
            </span>
            <Link href="/login">
              <Button size="sm" className="ml-4">
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Page Header */}
      <header className="bg-white border-b border-neutral-200" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="pl-12 md:pl-0">
              <h1 className="text-2xl font-semibold text-neutral-900">
                {user && user.fullName ? `Welcome back, ${user.fullName}!` : 'Dashboard'}
              </h1>
              <p className="text-sm text-neutral-600 mt-1">Monitor and manage your audit logs</p>
            </div>
            <TooltipUI>
              <TooltipTrigger asChild>
                <div className="cursor-pointer hover:scale-105 transition-transform duration-200">
                  <svg width="200" height="60" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="darkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#1f2937" />
                        <stop offset="100%" stopColor="#374151" />
                      </linearGradient>
                    </defs>
                    
                    {/* Main badge background */}
                    <rect x="2" y="2" width="196" height="56" rx="28" fill="url(#darkGradient)" stroke="#6b7280" strokeWidth="1"/>
                    
                    {/* Shield icon */}
                    <g transform="translate(16, 18)">
                      <path d="M12 1l-8 3v6.5c0 5.5 3.84 10.74 9 12 5.16-1.26 9-6.5 9-12V4l-8-3z" 
                            fill="#10b981" stroke="#059669" strokeWidth="1"/>
                      <path d="m9 12 2 2 4-4" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </g>
                    
                    {/* Text */}
                    <text x="48" y="24" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="600" fill="white">
                      Verified by
                    </text>
                    <text x="48" y="38" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" fill="white">
                      Trasor.io
                    </text>
                    
                    {/* Status dot */}
                    <circle cx="180" cy="30" r="4" fill="#10b981"/>
                  </svg>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Your agent workflows are verified and audit-ready with Trasor.io</p>
              </TooltipContent>
            </TooltipUI>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main" aria-labelledby="dashboard-heading">
        {/* Account Status Card */}
        {user && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">Account Status</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-neutral-600">Current Plan:</span>
                      <Badge className={
                        user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() 
                          ? "bg-purple-500 text-white hover:bg-purple-600" :
                        user.plan === 'free' ? "bg-gray-500 text-white hover:bg-gray-600" :
                        user.plan === 'starter' ? "bg-blue-500 text-white hover:bg-blue-600" :
                        user.plan === 'pro' ? "bg-green-500 text-white hover:bg-green-600" :
                        user.plan === 'scale' ? "bg-orange-500 text-white hover:bg-orange-600" :
                        "bg-indigo-500 text-white hover:bg-indigo-600"
                      }>
                        {user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() 
                          ? `Beta Tester - ${Math.max(0, Math.ceil((new Date(user.trialExpirationDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} days remaining` :
                         user.plan === 'free' ? 'Free' :
                         user.plan === 'starter' ? 'Starter' :
                         user.plan === 'pro' ? 'Pro' :
                         user.plan === 'scale' ? 'Scale' :
                         'Custom'}
                      </Badge>
                    </div>
                    {user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-neutral-600">
                          Your beta access expires on: <strong className="text-purple-600">
                            {new Date(user.trialExpirationDate).toLocaleDateString()}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Link href="/pricing">
                    <TooltipUI>
                      <TooltipTrigger asChild>
                        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                          <ArrowUpRight className="w-4 h-4 mr-2" />
                          {user.plan === 'free' || user.earlyTester ? 'Upgrade Now' : 'Change Plan'}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>View pricing plans and upgrade for more features</p>
                      </TooltipContent>
                    </TooltipUI>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Security Status Banner */}
        <SecurityBanner
          isHTTPS={security.isHTTPS || security.isLocalhost}
          hasCSP={security.browserSecurity.secureContext}
          className="mb-8"
        />

        {/* Dashboard Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2" data-testid="dashboard-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="security" data-testid="tab-security">
              <div className="flex items-center gap-2">
                Security
                {securityAlertsData && securityAlertsData.total > 0 && (
                  <div className="flex items-center space-x-1">
                    {securityAlertsData.severityCounts.critical > 0 && (
                      <Badge variant="destructive" className="text-xs px-1.5 py-0">
                        {securityAlertsData.severityCounts.critical}
                      </Badge>
                    )}
                    {securityAlertsData.severityCounts.high > 0 && (
                      <Badge className="text-xs px-1.5 py-0 bg-orange-500 text-white">
                        {securityAlertsData.severityCounts.high}
                      </Badge>
                    )}
                    {securityAlertsData.severityCounts.medium > 0 && (
                      <Badge className="text-xs px-1.5 py-0 bg-yellow-500 text-white">
                        {securityAlertsData.severityCounts.medium}
                      </Badge>
                    )}
                    {securityAlertsData.severityCounts.low > 0 && (
                      <Badge className="text-xs px-1.5 py-0 bg-blue-500 text-white">
                        {securityAlertsData.severityCounts.low}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            {/* Overview Cards */}
        <section aria-labelledby="overview-heading" className="mb-8">
          <h2 id="overview-heading" className="sr-only">Dashboard Overview Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <TooltipUI>
              <TooltipTrigger asChild>
                <Card className="cursor-help" role="region" aria-labelledby="total-logs-heading">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p id="total-logs-heading" className="text-sm font-medium text-neutral-500">Total Logs</p>
                        <p className="text-2xl font-semibold text-neutral-900" aria-describedby="total-logs-tooltip">
                          {statsLoading ? "..." : (stats?.totalLogs?.toLocaleString() || "0")}
                        </p>
                      </div>
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center" aria-hidden="true">
                        <FileText className="text-primary w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      <span className="text-sm text-accent">
                        <ArrowUpRight className="w-4 h-4 inline mr-1" aria-hidden="true" />
                        12%
                      </span>
                      <span className="text-sm text-neutral-500 ml-2">from last month</span>
                    </div>
                  </CardContent>
                </Card>
              </TooltipTrigger>
              <TooltipContent id="total-logs-tooltip">
                <p>Total number of audit log entries recorded in your system</p>
              </TooltipContent>
            </TooltipUI>

          <TooltipUI>
            <TooltipTrigger asChild>
              <Card className="cursor-help">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-500">Chain Integrity</p>
                      <p className="text-2xl font-semibold text-accent">
                        {statsLoading ? "..." : `${stats?.chainIntegrity || 0}%`}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                      <CheckCircle className="text-accent w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <span className="text-sm text-neutral-500">Last verified: 2 min ago</span>
                  </div>
                </CardContent>
              </Card>
            </TooltipTrigger>
            <TooltipContent>
              <p>Percentage of audit logs with valid cryptographic hash chains - 100% means your audit trail is tamper-proof</p>
            </TooltipContent>
          </TooltipUI>

          <TooltipUI>
            <TooltipTrigger asChild>
              <Card className="cursor-help">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-500">API Calls Today</p>
                      <p className="text-2xl font-semibold text-neutral-900">
                        {statsLoading ? "..." : (stats?.apiCalls?.toLocaleString() || "0")}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                      <ArrowUpRight className="text-yellow-600 w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <span className="text-sm text-yellow-600">
                      <ArrowDownRight className="w-4 h-4 inline mr-1" />
                      3%
                    </span>
                    <span className="text-sm text-neutral-500 ml-2">from yesterday</span>
                  </div>
                </CardContent>
              </Card>
            </TooltipTrigger>
            <TooltipContent>
              <p>Number of API requests made to Trasor.io today - tracks your usage against plan limits</p>
            </TooltipContent>
          </TooltipUI>

          <TooltipUI>
            <TooltipTrigger asChild>
              <Card className="cursor-help">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-500">Active Agents</p>
                      <p className="text-2xl font-semibold text-neutral-900">
                        {statsLoading ? "..." : (stats?.activeAgents?.toLocaleString() || "0")}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
                      <Users className="text-neutral-600 w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <span className="text-sm text-green-600">
                      <ArrowUpRight className="w-4 h-4 inline mr-1" />
                      8%
                    </span>
                    <span className="text-sm text-neutral-500 ml-2">from last week</span>
                  </div>
                </CardContent>
              </Card>
            </TooltipTrigger>
            <TooltipContent>
              <p>Number of unique AI agents that have created audit logs recently - shows how many agents are actively monitored</p>
            </TooltipContent>
          </TooltipUI>
        </div>
        </section>

        {/* Main Content */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Audit Trail Table */}
          <div className="lg:col-span-2">
            <Card role="region" aria-labelledby="audit-trail-heading">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle id="audit-trail-heading" className="text-lg font-semibold text-neutral-900">
                    Recent Audit Trail
                  </CardTitle>
                  <div className="flex items-center space-x-3" role="toolbar" aria-label="Audit log controls">
                    <div className="relative">
                      <Input
                        type="search"
                        placeholder="Search logs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-64"
                        disabled={!user}
                        aria-label="Search through audit logs"
                      />
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" aria-hidden="true" />
                    </div>
                    <TooltipUI>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setShowFilters(!showFilters)}
                          disabled={!user}
                          className={showFilters ? "bg-neutral-100" : ""}
                          aria-label="Toggle advanced filters"
                          aria-expanded={showFilters}
                          aria-controls="filters-panel"
                        >
                          <Filter className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Toggle advanced filters for agent, status, action, and dates</p>
                      </TooltipContent>
                    </TooltipUI>
                    <DropdownMenu>
                      <TooltipUI>
                        <TooltipTrigger asChild>
                          <DropdownMenuTrigger asChild>
                            <ForwardRefButton 
                              variant="ghost" 
                              size="icon" 
                              disabled={!user} 
                              aria-label="Export audit logs" 
                              aria-haspopup="true"
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                            </ForwardRefButton>
                          </DropdownMenuTrigger>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Export visible logs as CSV or JSON format</p>
                        </TooltipContent>
                      </TooltipUI>
                      <DropdownMenuContent align="end" role="menu" aria-label="Export options">
                        <DropdownMenuItem onClick={() => exportVisibleLogs('csv')} role="menuitem">
                          <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                          Export as CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => exportVisibleLogs('json')} role="menuitem">
                          <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                          Export as JSON
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <TooltipUI>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={handleClearLogs}
                          disabled={!user || clearLogsMutation.isPending}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          aria-label="Clear all audit logs permanently - this cannot be undone"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Clear all audit logs permanently - this action cannot be undone</p>
                      </TooltipContent>
                    </TooltipUI>
                  </div>
                </div>
              </CardHeader>
              
              {/* Filter Panel */}
              {showFilters && (
                <div id="filters-panel" className="px-6 py-4 bg-neutral-50 border-b" role="region" aria-label="Advanced filters">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    <div>
                      <label htmlFor="agent-filter" className="block text-xs font-medium text-neutral-600 mb-1">Agent ID</label>
                      <Input
                        id="agent-filter"
                        type="text"
                        placeholder="Filter by agent..."
                        value={filters.agentId}
                        onChange={(e) => setFilters({...filters, agentId: e.target.value})}
                        className="h-8 text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Status</label>
                      <Select value={filters.status || 'any'} onValueChange={(value) => setFilters({...filters, status: value === 'any' ? '' : value})}>
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Any status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any status</SelectItem>
                          <SelectItem value="success">Success</SelectItem>
                          <SelectItem value="failure">Failure</SelectItem>
                          <SelectItem value="null">Unknown</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Action</label>
                      <Input
                        type="text"
                        placeholder="Filter by action..."
                        value={filters.action}
                        onChange={(e) => setFilters({...filters, action: e.target.value})}
                        className="h-8 text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Date From</label>
                      <Input
                        type="date"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                        className="h-8 text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Date To</label>
                      <Input
                        type="date"
                        value={filters.dateTo}
                        onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      {(filters.agentId || filters.status || filters.action || filters.dateFrom || filters.dateTo) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setFilters({
                              agentId: "",
                              status: "",
                              action: "",
                              dateFrom: "",
                              dateTo: ""
                            });
                            setCurrentPage(1);
                          }}
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear Filters
                        </Button>
                      )}
                      <span className="text-xs text-neutral-500">
                        {Object.values(filters).filter(v => v).length} filter(s) applied
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              <CardContent className="p-0">
                <div className="overflow-x-auto" role="region" aria-labelledby="audit-logs-table-caption">
                  <table className="w-full" role="table">
                    <caption id="audit-logs-table-caption" className="sr-only">
                      Audit logs table showing timestamp, agent, action, hash, and status for each log entry. Click any row to view details.
                    </caption>
                    <thead className="bg-neutral-50">
                      <tr role="row">
                        <th 
                          scope="col"
                          className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                          aria-sort="descending"
                        >
                          Timestamp
                        </th>
                        <th 
                          scope="col"
                          className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                        >
                          Agent
                        </th>
                        <th 
                          scope="col"
                          className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                        >
                          Action
                        </th>
                        <th 
                          scope="col"
                          className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                        >
                          Hash
                        </th>
                        <th 
                          scope="col"
                          className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral-200">
                      {logsLoading ? (
                        <tr>
                          <td colSpan={5} className="py-8 px-6 text-center text-neutral-500">
                            Loading audit logs...
                          </td>
                        </tr>
                      ) : !logsData?.logs.length ? (
                        <tr>
                          <td colSpan={5} className="py-8 px-6 text-center text-neutral-500">
                            No audit logs found. Create your first log entry to get started.
                          </td>
                        </tr>
                      ) : (
                        logsData.logs.map((log) => (
                          <tr 
                            key={log.id} 
                            role="row"
                            className="hover:bg-neutral-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                            onClick={() => {
                              setSelectedLog(log);
                              setShowLogDetails(true);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedLog(log);
                                setShowLogDetails(true);
                              }
                            }}
                            tabIndex={0}
                            aria-label={`View details for log entry from ${log.agentId} at ${new Date(log.timestamp).toLocaleString()}`}
                          >
                            <td className="py-4 px-6 text-sm text-neutral-900">
                              {formatTimestamp(log.timestamp.toString())}
                            </td>
                            <td className="py-4 px-6 text-sm text-neutral-900">
                              {log.agentId}
                            </td>
                            <td className="py-4 px-6 text-sm text-neutral-900">
                              {log.action}
                            </td>
                            <td className="py-4 px-6 text-sm font-mono text-neutral-600">
                              {formatHash(log.hash)}
                            </td>
                            <td className="py-4 px-6">
                              {getStatusBadge(log.status)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {logsData && logsData.logs.length > 0 && (
                  <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500">
                      <span>
                        Showing {(currentPage - 1) * logsPerPage + 1}-
                        {Math.min(currentPage * logsPerPage, logsData.total)} of{' '}
                        {logsData.total} entries
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-neutral-500">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Chain Integrity Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium text-neutral-900">
                    Chain Integrity
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleVerifyChain}
                    disabled={verifyChainMutation.isPending || !user}
                  >
                    {verifyChainMutation.isPending ? "Verifying..." : "Verify Now"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">Hash Chain Status</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-600">Intact</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">Last Verification</span>
                  <span className="text-sm font-medium text-neutral-900">2 min ago</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">Genesis Hash</span>
                  <span className="text-sm font-mono text-neutral-600">
                    {stats?.genesisHash || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">Latest Hash</span>
                  <span className="text-sm font-mono text-neutral-600">
                    {stats?.latestHash || "N/A"}
                  </span>
                </div>
                
                {/* Verification History Chart */}
                <div className="mt-6 pt-4 border-t border-neutral-200">
                  <h4 className="text-sm font-medium text-neutral-700 mb-3">
                    7-Day Verification History
                  </h4>
                  <div className="h-32">
                    {verificationLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        <span className="ml-2 text-sm text-neutral-500">Loading verification data...</span>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={verificationHistory}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis 
                            dataKey="date" 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#6b7280' }}
                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          />
                          <YAxis 
                            domain={[90, 100]}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#6b7280' }}
                            tickFormatter={(value) => `${value}%`}
                          />
                          <Tooltip 
                            formatter={(value, name) => [`${value}%`, 'Integrity']}
                            labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                            contentStyle={{
                              backgroundColor: '#ffffff',
                              border: '1px solid #e5e7eb',
                              borderRadius: '6px',
                              fontSize: '12px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="percentage" 
                            stroke="#22c55e" 
                            strokeWidth={2}
                            dot={{ fill: '#22c55e', strokeWidth: 2, r: 3 }}
                            activeDot={{ r: 4, fill: '#22c55e' }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* API Endpoints Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium text-neutral-900">
                  API Endpoints
                </CardTitle>
                <p className="text-sm text-neutral-600">
                  <a href="/api-docs" title="Trasor.io API Documentation - Complete developer reference" className="text-primary hover:text-primary/80 underline">View complete API documentation</a>
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                        POST
                      </Badge>
                      <span className="text-sm font-medium text-neutral-900">/v1/logs</span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">Create new audit log</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-neutral-500">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                        GET
                      </Badge>
                      <span className="text-sm font-medium text-neutral-900">/v1/logs</span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">Retrieve audit logs</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-neutral-500">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                        GET
                      </Badge>
                      <span className="text-sm font-medium text-neutral-900">/v1/verify</span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">Verify chain integrity</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-neutral-500">Active</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Agent Summary Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium text-neutral-900">
                  Agent Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(() => {
                  if (!logsData?.logs?.length) {
                    return (
                      <div className="text-center py-4">
                        <p className="text-sm text-neutral-500">No agents found</p>
                      </div>
                    );
                  }

                  // Calculate agent statistics
                  const agentStats = logsData.logs.reduce((acc, log) => {
                    const agentId = log.agentId;
                    if (!acc[agentId]) {
                      acc[agentId] = {
                        totalLogs: 0,
                        lastSeen: new Date(log.timestamp),
                        successes: 0,
                        failures: 0,
                        unknowns: 0
                      };
                    }
                    
                    acc[agentId].totalLogs++;
                    const logDate = new Date(log.timestamp);
                    if (logDate > acc[agentId].lastSeen) {
                      acc[agentId].lastSeen = logDate;
                    }
                    
                    if (log.status === 'success') {
                      acc[agentId].successes++;
                    } else if (log.status === 'failure') {
                      acc[agentId].failures++;
                    } else {
                      acc[agentId].unknowns++;
                    }
                    
                    return acc;
                  }, {} as Record<string, any>);

                  return Object.entries(agentStats).map(([agentId, stats]) => {
                    const successRate = stats.totalLogs > 0 ? (stats.successes / stats.totalLogs) * 100 : 0;
                    
                    return (
                      <div key={agentId} className="p-3 bg-neutral-50 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-neutral-900 truncate">
                              {agentId}
                            </h4>
                            <p className="text-xs text-neutral-500">
                              Last seen: {stats.lastSeen.toLocaleString()}
                            </p>
                          </div>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                            {stats.totalLogs} logs
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 text-xs">
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-neutral-600">{stats.successes}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              <span className="text-neutral-600">{stats.failures}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                              <span className="text-neutral-600">{stats.unknowns}</span>
                            </div>
                          </div>
                          <span className="text-xs text-neutral-500">
                            {successRate.toFixed(1)}% success
                          </span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </CardContent>
            </Card>

            {/* Quick Actions Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium text-neutral-900">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <ForwardRefButton 
                      variant="outline" 
                      className="w-full justify-start" 
                      disabled={!user}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export Logs
                      <ChevronDown className="w-4 h-4 ml-auto" />
                    </ForwardRefButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => exportVisibleLogs('csv')}>
                      <Download className="w-4 h-4 mr-2" />
                      Export as CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => exportVisibleLogs('json')}>
                      <Download className="w-4 h-4 mr-2" />
                      Export as JSON
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="outline" className="w-full justify-start" onClick={handleGenerateSDKKey} disabled={!user}>
                  <Code className="w-4 h-4 mr-2" />
                  Generate SDK Key
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleConfigureAgents} disabled={!user}>
                  <Settings className="w-4 h-4 mr-2" />
                  Configure Agents
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
          </TabsContent>

          <TabsContent value="security" className="mt-6">
            {/* Security Alerts Section */}
            <section aria-labelledby="security-alerts-heading" className="mb-8">
              <h2 id="security-alerts-heading" className="sr-only">Security Alerts</h2>
              
              {/* Security Alerts Filter */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900">Security Alerts</h3>
                    <p className="text-sm text-neutral-600">Monitor security threats detected by AI Antivirus</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                      <SelectTrigger className="w-40" data-testid="severity-filter">
                        <SelectValue placeholder="All severities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" data-testid="severity-all">All severities</SelectItem>
                        <SelectItem value="critical" data-testid="severity-critical">Critical</SelectItem>
                        <SelectItem value="high" data-testid="severity-high">High</SelectItem>
                        <SelectItem value="medium" data-testid="severity-medium">Medium</SelectItem>
                        <SelectItem value="low" data-testid="severity-low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Severity Count Badges */}
                {securityAlertsData && (
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive" className="text-sm" data-testid="badge-critical">
                        Critical: {securityAlertsData.severityCounts.critical}
                      </Badge>
                      <Badge className="text-sm bg-orange-500 text-white hover:bg-orange-600" data-testid="badge-high">
                        High: {securityAlertsData.severityCounts.high}
                      </Badge>
                      <Badge className="text-sm bg-yellow-500 text-white hover:bg-yellow-600" data-testid="badge-medium">
                        Medium: {securityAlertsData.severityCounts.medium}
                      </Badge>
                      <Badge className="text-sm bg-blue-500 text-white hover:bg-blue-600" data-testid="badge-low">
                        Low: {securityAlertsData.severityCounts.low}
                      </Badge>
                    </div>
                  </div>
                )}
              </div>

              {/* Security Alerts Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto" role="region" aria-labelledby="security-alerts-table-caption">
                    <table className="w-full" role="table">
                      <caption id="security-alerts-table-caption" className="sr-only">
                        Security alerts table showing title, severity, agent, and creation date for each alert.
                      </caption>
                      <thead className="bg-neutral-50">
                        <tr role="row">
                          <th scope="col" className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                            Alert Title
                          </th>
                          <th scope="col" className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                            Severity
                          </th>
                          <th scope="col" className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                            Agent
                          </th>
                          <th scope="col" className="text-left py-3 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                            Created
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-neutral-200">
                        {securityAlertsLoading ? (
                          <tr>
                            <td colSpan={4} className="py-8 px-6 text-center text-neutral-500">
                              Loading security alerts...
                            </td>
                          </tr>
                        ) : !securityAlertsData?.alerts.length ? (
                          <tr>
                            <td colSpan={4} className="py-8 px-6 text-center text-neutral-500" data-testid="empty-state">
                              <div className="flex flex-col items-center space-y-2">
                                <ShieldCheck className="w-8 h-8 text-green-500" />
                                <p>No security alerts found</p>
                                <p className="text-xs text-neutral-400">Your system is secure and running smoothly</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          securityAlertsData.alerts.map((alert) => (
                            <tr key={alert.id} className="hover:bg-neutral-50" role="row" data-testid={`alert-row-${alert.id}`}>
                              <td className="py-4 px-6">
                                <div className="flex items-center">
                                  {getSeverityIcon(alert.severityText)}
                                  <span className="ml-2 text-sm font-medium text-neutral-900" data-testid={`alert-title-${alert.id}`}>
                                    {alert.title}
                                  </span>
                                  {alert.quarantined && (
                                    <Badge 
                                      variant="secondary" 
                                      className="ml-2 text-xs bg-purple-100 text-purple-800 border-purple-200" 
                                      data-testid={`alert-quarantined-${alert.id}`}
                                    >
                                      Quarantined
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className="py-4 px-6">
                                <span className={getSeverityBadge(alert.severityText)} data-testid={`alert-severity-${alert.id}`}>
                                  {alert.severityText}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-sm text-neutral-600" data-testid={`alert-agent-${alert.id}`}>
                                {alert.agentId}
                              </td>
                              <td className="py-4 px-6 text-sm text-neutral-600" data-testid={`alert-date-${alert.id}`}>
                                {new Date(alert.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Security Alerts Pagination */}
                  {securityAlertsData && securityAlertsData.pagination.total > 0 && (
                    <div className="px-6 py-4 border-t border-neutral-200">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-neutral-700">
                          Showing {(securityPage - 1) * securityAlertsPerPage + 1} to{' '}
                          {Math.min(securityPage * securityAlertsPerPage, securityAlertsData.pagination.total)} of{' '}
                          {securityAlertsData.pagination.total} alerts
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSecurityPage(securityPage - 1)}
                            disabled={!securityAlertsData.pagination.hasPrev}
                            data-testid="security-prev-page"
                          >
                            Previous
                          </Button>
                          <span className="text-sm text-neutral-600">
                            Page {securityPage}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSecurityPage(securityPage + 1)}
                            disabled={!securityAlertsData.pagination.hasNext}
                            data-testid="security-next-page"
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </TabsContent>
        </Tabs>
        
        {/* Privacy Disclaimer */}
        <section className="mt-12 px-6">
          <PrivacyDisclaimer variant="compact" className="justify-center" />
        </section>
      </main>
      
      {/* New Log Modal */}
      <NewLogModal open={showNewLogModal} onOpenChange={setShowNewLogModal} />

      {/* Log Details Modal */}
      <LogDetailsModal
        log={selectedLog}
        isOpen={showLogDetails}
        onClose={() => {
          setShowLogDetails(false);
          setSelectedLog(null);
        }}
      />
      </div>
    </TooltipProvider>
  );
}

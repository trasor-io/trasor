import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Zap, 
  Code, 
  FileText, 
  DollarSign, 
  HeadphonesIcon,
  Settings,
  User,
  Users,
  Menu,
  X,
  Shield,
  ScrollText,
  LogIn,
  LogOut,
  HelpCircle,
  BookOpen,
  Network,
  Activity,
  FileCheck,
  GitBranch,
  Key,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Wrench,
  CreditCard,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ForwardRefButton } from "@/components/ui/forward-ref-button";
import { Separator } from "@/components/ui/separator";
import logoImage from "@assets/Trasor (1200 x 400 px)_1752862338834.png";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useA2AFeature } from "@/hooks/use-a2a-feature";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  isNew?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
  defaultExpanded?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}

// Core App items (always visible)
const coreNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Real-Time Observability", href: "/observability", icon: Activity },
  { label: "AI Antivirus", href: "/antivirus", icon: ShieldCheck, isNew: true },
  { label: "Agents", href: "/agents-verification", icon: Users },
];

// Grouped navigation items
const navGroups: NavGroup[] = [
  {
    title: "Security & Compliance",
    icon: Shield,
    defaultExpanded: false,
    items: [
      { label: "Access Control (RBAC)", href: "/rbac", icon: Shield },
      { label: "ISO 42001 Compliance", href: "/compliance", icon: FileCheck },
      { label: "Zero-Knowledge Proofs", href: "/zk-proofs", icon: Key },
      { label: "Behavioral Drift Detection", href: "/drift-detection", icon: GitBranch },
    ]
  },
  {
    title: "Build & Integrate", 
    icon: Wrench,
    defaultExpanded: false,
    items: [
      { label: "Quick Start", href: "/quick-start", icon: Zap },
      { label: "No Code Builder", href: "/no-code-docs", icon: BookOpen },
      { label: "API Docs", href: "/api-docs", icon: Code },
      { label: "SDK", href: "/sdk", icon: FileText },
    ]
  },
  {
    title: "Account & Resources",
    icon: CreditCard,
    defaultExpanded: false,
    items: [
      { label: "Pricing", href: "/pricing", icon: DollarSign },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Support", href: "/troubleshooting-support", icon: HelpCircle },
      { label: "Trasor Academy", href: "/trasor-academy", icon: GraduationCap },
    ]
  }
];

const a2aNavItem: NavItem = { label: "A2A Protocol", href: "/a2a-dashboard", icon: Network };

const tooltips: Record<string, string> = {
  "Dashboard": "Your AI audit trail overview and key stats at a glance",
  "Real-Time Observability": "Monitor agent activity in real-time, detect prompt injections, and view security alerts",
  "AI Antivirus": "Comprehensive security monitoring with threat detection, quarantine management, and security alerts",
  "Access Control (RBAC)": "Manage agent roles, permissions, and monitor security violations",
  "ISO 42001 Compliance": "Track AI management system compliance with ISO/IEC 42001:2023 standards",
  "Zero-Knowledge Proofs": "Verify audit integrity without exposing sensitive business logic",
  "Behavioral Drift Detection": "Monitor AI agents for anomalies and security pattern deviations",
  "Quick Start": "Get started fast — how Trasor.io works and how to integrate",
  "Agents/Verification Badges": "Manage AI agents and create verification badges",
  "A2A Protocol": "Agent-to-Agent communication management, policies, and workflows (read-only mode)",
  "No Code Builder Docs": "Master prompt and integration guide for no-code AI agent builders",
  "API Docs": "Reference for all API endpoints and parameters",
  "SDK": "SDK libraries and examples for easy integration",
  "Pricing": "Plans, pricing details and what's included",
  "Troubleshooting/Support": "Get help, diagnose issues, and contact support",
  "Settings": "Manage your account, API keys, and preferences",
  "Trasor Academy": "Learn how to design, build and verify multi-agent systems with this FREE 8 hour course",
};

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { isA2AEnabled } = useA2AFeature();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  
  // Track previous location to detect actual route changes
  const [prevLocation, setPrevLocation] = useState(location);
  
  // Add A2A Protocol to Security & Compliance group if enabled
  const enhancedNavGroups = navGroups.map(group => {
    if (group.title === "Security & Compliance" && isA2AEnabled) {
      return {
        ...group,
        items: [...group.items, a2aNavItem]
      };
    }
    return group;
  });
  
  const toggleGroup = (groupTitle: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupTitle)) {
        newSet.delete(groupTitle);
      } else {
        newSet.add(groupTitle);
      }
      return newSet;
    });
  };
  
  // Close sidebar when route changes on mobile
  useEffect(() => {
    // Only close if sidebar is open and route actually changed
    if (isOpen && location !== prevLocation && window.innerWidth < 768) {
      onClose();
      setPrevLocation(location);
    }
  }, [location, isOpen, prevLocation, onClose]);

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      
      {/* Sidebar */}
      <aside 
        id="navigation"
        className={`
          fixed left-0 top-0 h-full w-64 bg-white border-r border-neutral-200 flex flex-col z-50
          transition-transform duration-300 ease-in-out overflow-y-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
        role="navigation"
        aria-label="Main navigation"
      >
      {/* Logo and mobile close button */}
      <div className="p-6 pb-4 flex justify-between items-center">
        <Link href="/" aria-label="Go to home page">
          <img 
            src={logoImage} 
            alt="Trasor.io - Trust Infrastructure for AI Workflows" 
            className="h-20 object-contain cursor-pointer"
          />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto pb-6" role="navigation" aria-label="Dashboard navigation">
        {/* Core App Items */}
        <div className="mb-6">
          <ul role="list">
            {coreNavItems.map((item) => {
              const isActive = location === item.href || 
                (item.href === "/dashboard" && location === "/");
              const Icon = item.icon;
              
              return (
                <li key={item.label}>
                  <Link 
                    href={item.href} 
                    className="block"
                    aria-current={isActive ? 'page' : undefined}
                    title={tooltips[item.label] || `Navigate to ${item.label}`}
                  >
                    <div className={`
                      flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200
                      focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-white
                      ${isActive 
                        ? 'bg-primary text-white shadow-md shadow-primary/20' 
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                      }
                    `}>
                      <Icon className="mr-3 h-4 w-4" aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {item.isNew && (
                        <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          New
                        </span>
                      )}
                      {item.badge && (
                        <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Grouped Items */}
        {enhancedNavGroups.map((group) => {
          const isExpanded = expandedGroups.has(group.title);
          const GroupIcon = group.icon;
          
          return (
            <div key={group.title} className="mb-4">
              <Button
                variant="ghost"
                className="w-full justify-between px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                onClick={() => toggleGroup(group.title)}
                aria-expanded={isExpanded}
                aria-controls={`group-${group.title.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="flex items-center">
                  {GroupIcon && <GroupIcon className="mr-3 h-4 w-4" aria-hidden="true" />}
                  <span>{group.title}</span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
              
              {isExpanded && (
                <ul 
                  role="list" 
                  id={`group-${group.title.replace(/\s+/g, '-').toLowerCase()}`}
                  className="ml-4 mt-2 space-y-1"
                >
                  {group.items.map((item) => {
                    const isActive = location === item.href;
                    const Icon = item.icon;
                    
                    return (
                      <li key={item.label}>
                        <Link 
                          href={item.href} 
                          className="block"
                          aria-current={isActive ? 'page' : undefined}
                          title={tooltips[item.label] || `Navigate to ${item.label}`}
                        >
                          <div className={`
                            flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-200
                            focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-white
                            ${isActive 
                              ? 'bg-primary text-white shadow-md shadow-primary/20' 
                              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                            }
                          `}>
                            <Icon className="mr-3 h-4 w-4" aria-hidden="true" />
                            <span className="flex-1">{item.label}</span>
                            {item.isNew && (
                              <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                New
                              </span>
                            )}
                            {item.badge && (
                              <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Account Section */}
      <div className="p-4 border-t border-neutral-200">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <ForwardRefButton 
                variant="ghost" 
                className="w-full justify-start gap-3 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                aria-label={`Account menu for ${user.email} - Profile, Settings, and Logout options`}
                aria-haspopup="true"
                aria-expanded="false"
              >
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex-1 text-left">
                  <span className="text-sm font-medium block">Account</span>
                  <span className="text-xs text-neutral-500 block truncate">{user.email}</span>
                </div>
              </ForwardRefButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" role="menu" aria-label="Account options">
              <DropdownMenuItem role="menuitem">
                <Link href="/profile" className="flex items-center w-full" aria-label="View and edit your profile">
                  <User className="w-4 h-4 mr-2" aria-hidden="true" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem role="menuitem">
                <Link href="/settings" className="flex items-center w-full" aria-label="Manage account settings and API keys">
                  <Settings className="w-4 h-4 mr-2" aria-hidden="true" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator role="separator" />
              <DropdownMenuItem 
                role="menuitem"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                aria-label="Log out of your account securely"
              >
                <LogOut className="w-4 h-4 mr-2" aria-hidden="true" />
                {logoutMutation.isPending ? "Logging out..." : "Logout"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="space-y-2">
            <Link href="/login">
              <Button 
                variant="default" 
                className="w-full justify-start gap-3"
                title="Sign in to your account"
              >
                <LogIn className="w-4 h-4" />
                <span className="text-sm font-medium">Sign In</span>
              </Button>
            </Link>
            <Link href="/register">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                title="Create a new account"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">Register</span>
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Legal Links Section */}
      <div className="p-4 border-t border-neutral-200">
        <div className="space-y-1">
          <Link href="/privacy">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 text-xs"
              title="Privacy Policy, Cookie Policy and GDPR Compliance"
            >
              <Shield className="w-3 h-3 flex-shrink-0" />
              <span>Privacy & Cookies</span>
            </Button>
          </Link>
          <Link href="/terms">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 text-xs"
              title="Terms of Service and user agreement"
            >
              <ScrollText className="w-3 h-3 flex-shrink-0" />
              <span>Terms of Service</span>
            </Button>
          </Link>
        </div>
      </div>
      </aside>
    </>
  );
}
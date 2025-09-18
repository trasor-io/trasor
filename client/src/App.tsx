import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import Dashboard from "@/pages/dashboard";
import Landing from "@/pages/landing";
import ObservabilityDashboard from "@/pages/observability";
import RBACManagement from "@/pages/rbac-management";
import ISOComplianceDashboard from "@/pages/iso-compliance";
import ZeroKnowledgeProofs from "@/pages/zk-proofs";
import BehavioralDriftDetection from "@/pages/drift-detection";
import AntivirusDashboard from "@/pages/antivirus";
import ApiDocs from "@/pages/api-docs";
import SDK from "@/pages/sdk";
import Settings from "@/pages/settings";
import Profile from "@/pages/profile";
import AgentsVerification from "@/pages/agents-verification";
import A2ADashboard from "@/pages/a2a-dashboard";
import A2ADemo from "@/pages/a2a-demo";
import AcademyModule1 from "@/pages/academy-module-1";
import TrasorAcademy from "@/pages/trasor-academy";
import VerifyPage from "@/pages/verify";
import NoCodeDocsPage from "@/pages/no-code-docs";
import QuickStart from "@/pages/quick-start";
import Pricing from "@/pages/pricing";
import TroubleshootingSupport from "@/pages/troubleshooting-support";
import Privacy from "@/pages/privacy";
import PrivacyPolicy from "@/pages/privacy-policy";
import Terms from "@/pages/terms";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import RegisterPage from "@/pages/register";
import LoginPage from "@/pages/login";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import DashboardLayout from "@/components/DashboardLayout";
import ScrollToTop from "@/components/ScrollToTop";

// Global error handler to catch unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Check if it's a network error that we should ignore
  if (event.reason && typeof event.reason === 'object') {
    // Check if it's marked as a network error
    if ((event.reason as any).isNetworkError) {
      event.preventDefault();
      return;
    }
    
    const errorMessage = event.reason.message || String(event.reason);
    if (errorMessage.includes('Failed to fetch') || 
        errorMessage.includes('fetch') ||
        errorMessage.includes('NetworkError') ||
        errorMessage.includes('TypeError: Failed to fetch') ||
        errorMessage.includes('Load failed')) {
      // Prevent the error from showing in the runtime error overlay
      event.preventDefault();
      return;
    }
  }
  
  // Also check for string errors
  if (typeof event.reason === 'string' && 
      (event.reason.includes('Failed to fetch') || 
       event.reason.includes('fetch') ||
       event.reason.includes('NetworkError'))) {
    event.preventDefault();
    return;
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard">
        {() => (
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/observability">
        {() => (
          <DashboardLayout>
            <ObservabilityDashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/rbac">
        {() => (
          <DashboardLayout>
            <RBACManagement />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/compliance">
        {() => (
          <DashboardLayout>
            <ISOComplianceDashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/zk-proofs">
        {() => (
          <DashboardLayout>
            <ZeroKnowledgeProofs />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/drift-detection">
        {() => (
          <DashboardLayout>
            <BehavioralDriftDetection />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/antivirus">
        {() => (
          <DashboardLayout>
            <AntivirusDashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/quick-start">
        {() => (
          <DashboardLayout>
            <QuickStart />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/api-docs">
        {() => (
          <DashboardLayout>
            <ApiDocs />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/sdk">
        {() => (
          <DashboardLayout>
            <SDK />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/settings">
        {() => (
          <DashboardLayout>
            <Settings />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/profile">
        {() => (
          <DashboardLayout>
            <Profile />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/agents-verification">
        {() => (
          <DashboardLayout>
            <AgentsVerification />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/a2a-dashboard">
        {() => (
          <DashboardLayout>
            <A2ADashboard />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/a2a-demo">
        <A2ADemo />
      </Route>
      <Route path="/demo">
        <A2ADemo />
      </Route>
      <Route path="/academy/module-1" component={AcademyModule1} />
      <Route path="/trasor-academy/module-1" component={AcademyModule1} />
      <Route path="/trasor-academy" component={TrasorAcademy} />
      {/* Legacy redirects for old URLs */}
      <Route path="/agents">
        {() => {
          window.location.href = "/agents-verification";
          return null;
        }}
      </Route>
      <Route path="/badges">
        {() => {
          window.location.href = "/agents-verification";
          return null;
        }}
      </Route>
      <Route path="/no-code-docs">
        {() => (
          <DashboardLayout>
            <NoCodeDocsPage />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/pricing">
        {() => (
          <DashboardLayout>
            <Pricing />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/troubleshooting-support">
        {() => (
          <DashboardLayout>
            <TroubleshootingSupport />
          </DashboardLayout>
        )}
      </Route>
      {/* Legacy redirects for old URLs */}
      <Route path="/troubleshooting">
        {() => {
          window.location.href = "/troubleshooting-support";
          return null;
        }}
      </Route>
      <Route path="/support">
        {() => {
          window.location.href = "/troubleshooting-support";
          return null;
        }}
      </Route>
      <Route path="/trasor-academy">
        {() => (
          <DashboardLayout>
            <TrasorAcademy />
          </DashboardLayout>
        )}
      </Route>
      <Route path="/privacy">
        <Privacy />
      </Route>
      <Route path="/privacy-policy">
        <PrivacyPolicy />
      </Route>
      <Route path="/terms">
        <Terms />
      </Route>
      <Route path="/verify/:agentId" component={VerifyPage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <ScrollToTop />
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

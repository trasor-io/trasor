import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  ShieldCheck, 
  AlertTriangle, 
  Shield, 
  Lock, 
  Eye, 
  Zap, 
  CheckCircle,
  ArrowRight,
  TrendingDown,
  Activity
} from "lucide-react";
import { Link } from "wouter";

export default function AntivirusMarketingSection() {
  const features = [
    {
      icon: AlertTriangle,
      title: "Prompt Injection Detection",
      description: "Real-time scanning of all audit logs for 20+ attack patterns including prompt injections, jailbreaks, and malicious instructions.",
      benefits: [
        "Detects 99.9% of known attacks",
        "Real-time pattern analysis",
        "Zero-day threat identification",
        "Behavioral anomaly detection"
      ],
      color: "text-red-600 bg-red-50"
    },
    {
      icon: Lock,
      title: "Smart Quarantine",
      description: "Automatically isolate high-risk events while preserving audit trails. Suspicious activities are flagged and contained instantly.",
      benefits: [
        "Automatic threat containment",
        "Preserves audit integrity",
        "Manual review workflows",
        "Zero false-positive blocking"
      ],
      color: "text-amber-600 bg-amber-50"
    },
    {
      icon: Shield,
      title: "Threat Intelligence",
      description: "Continuously updated signature database with versioned rule bundles for the latest threat detection capabilities.",
      benefits: [
        "Daily signature updates",
        "Versioned rule bundles",
        "Community threat feeds",
        "Custom rule support"
      ],
      color: "text-blue-600 bg-blue-50"
    },
    {
      icon: Activity,
      title: "Real-time Monitoring",
      description: "Live security dashboard with instant alerts, severity-based prioritization, and comprehensive threat analytics.",
      benefits: [
        "Instant security alerts",
        "Severity-based triage",
        "Comprehensive dashboards",
        "Historical trend analysis"
      ],
      color: "text-green-600 bg-green-50"
    }
  ];

  const stats = [
    { value: "99.9%", label: "Detection Rate", description: "Industry-leading accuracy in threat detection" },
    { value: "<100ms", label: "Response Time", description: "Near-instant threat identification and quarantine" },
    { value: "20+", label: "Attack Patterns", description: "Comprehensive coverage of known threat vectors" },
    { value: "24/7", label: "Protection", description: "Continuous monitoring and threat detection" }
  ];

  return (
    <TooltipProvider>
      <section className="py-20 bg-gradient-to-br from-red-50 via-white to-amber-50 border-t border-neutral-100" aria-labelledby="antivirus-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-red-100 text-red-700 px-4 py-2 text-sm font-medium" data-testid="antivirus-badge">
              🛡️ NEW: ANTIVIRUS FOR AI
            </Badge>
            <h2 id="antivirus-heading" className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
              World's First AI Antivirus Engine
            </h2>
            <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-8">
              Protect your AI agents from prompt injections, data exfiltration, and malicious attacks with our 
              advanced threat detection engine. Real-time scanning, smart quarantine, and comprehensive security monitoring.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
              <Link href="/antivirus" title="AI Antivirus Dashboard - Monitor threats and security">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="lg" 
                      className="bg-red-600 text-white hover:bg-red-700 hover:shadow-lg transition-all duration-200 px-8 py-3"
                      data-testid="button-antivirus-dashboard"
                    >
                      <ShieldCheck className="mr-2 h-5 w-5" />
                      View Security Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Access comprehensive AI security monitoring and threat management</p>
                  </TooltipContent>
                </Tooltip>
              </Link>
              
              <Link href="/register" title="Get Started with AI Antivirus Protection">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="lg"
                      className="text-red-600 border-red-600 hover:bg-red-600 hover:text-white px-8 py-3"
                      data-testid="button-get-protection"
                    >
                      Get AI Protection
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Start protecting your AI agents with free AI Antivirus</p>
                  </TooltipContent>
                </Tooltip>
              </Link>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-2 hover:shadow-xl transition-shadow duration-300 overflow-hidden" data-testid={`card-antivirus-feature-${index}`}>
                  <CardHeader className="pb-4">
                    <div className={`p-3 rounded-lg ${feature.color} w-fit mb-4`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-neutral-900">
                      {feature.title}
                    </CardTitle>
                    <p className="text-neutral-600 text-sm">
                      {feature.description}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {feature.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center text-sm text-neutral-700">
                          <CheckCircle className="w-3 h-3 text-green-600 mr-2 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Stats Section */}
          <div className="bg-gradient-to-r from-red-500 to-amber-500 rounded-2xl p-8 text-white mb-16" data-testid="antivirus-stats">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-2">Industry-Leading Protection</h3>
              <p className="text-red-100">Trusted by enterprises to secure their AI workflows</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center" data-testid={`stat-antivirus-${index}`}>
                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm font-medium text-red-100 mb-1">{stat.label}</div>
                  <div className="text-xs text-red-200">{stat.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* How It Works */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-neutral-900 mb-8">How AI Antivirus Works</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center" data-testid="step-detect">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-8 h-8 text-red-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">1. Detect</h4>
                <p className="text-neutral-600 text-sm">
                  Real-time scanning of all audit logs for malicious patterns, prompt injections, and behavioral anomalies
                </p>
              </div>
              <div className="text-center" data-testid="step-contain">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-amber-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">2. Contain</h4>
                <p className="text-neutral-600 text-sm">
                  Automatically quarantine high-risk events while preserving audit integrity for investigation
                </p>
              </div>
              <div className="text-center" data-testid="step-protect">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">3. Protect</h4>
                <p className="text-neutral-600 text-sm">
                  Continuous monitoring with instant alerts and comprehensive security analytics for peace of mind
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-16 text-center">
            <div className="inline-flex items-center space-x-2 text-sm text-neutral-600">
              <ShieldCheck className="w-4 h-4 text-red-600" />
              <span>Join thousands of enterprises protecting their AI workflows</span>
            </div>
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
}
import { Shield, AlertTriangle, Eye, Zap, Lock, Activity, FileText, Fingerprint, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SecurityFeaturesSection() {
  const features = [
    {
      icon: AlertTriangle,
      title: "Prompt Injection Detection",
      description: "Automatically scans all audit logs for 20+ attack patterns and behavioral anomalies",
      highlights: [
        "Real-time pattern analysis",
        "20+ attack vectors covered",
        "Behavioral anomaly detection",
        "Zero-day threat identification"
      ],
      badge: "AI-Powered",
      color: "text-orange-600 bg-orange-50"
    },
    {
      icon: Shield,
      title: "Security Alerts",
      description: "Real-time notifications when threats are detected",
      highlights: [
        "Instant threat notifications",
        "Severity-based prioritization",
        "Automated response workflows",
        "Dashboard integration"
      ],
      badge: "Real-Time",
      color: "text-red-600 bg-red-50"
    },
    {
      icon: Lock,
      title: "Role-Based Access Control",
      description: "Enterprise-grade permission management for AI agents",
      highlights: [
        "Define agent roles & permissions",
        "Enforce least-privilege principles",
        "Track permission violations",
        "Block unauthorized actions"
      ],
      badge: "Enterprise",
      color: "text-purple-600 bg-purple-50"
    },
    {
      icon: FileText,
      title: "ISO 42001 Compliance",
      description: "Automated compliance mapping for AI management standards",
      highlights: [
        "26 ISO controls tracked",
        "Real-time compliance scoring",
        "Audit log evidence mapping",
        "Automated compliance reports"
      ],
      badge: "NEW",
      color: "text-blue-600 bg-blue-50"
    },
    {
      icon: Fingerprint,
      title: "Zero-Knowledge Proofs",
      description: "Verify audit completeness without exposing business logic",
      highlights: [
        "Privacy-preserving verification",
        "Merkle tree proof generation",
        "Third-party audit support",
        "Finance & healthcare ready"
      ],
      badge: "Advanced",
      color: "text-indigo-600 bg-indigo-50"
    },
    {
      icon: TrendingUp,
      title: "Behavioral Drift Detection",
      description: "Real-time monitoring for agent anomalies and drift",
      highlights: [
        "Pattern deviation alerts",
        "Baseline behavior tracking",
        "Security threat detection",
        "Autonomous system safety"
      ],
      badge: "AI Safety",
      color: "text-cyan-600 bg-cyan-50"
    }
  ];

  const stats = [
    { value: "20+", label: "Attack Patterns", icon: Eye },
    { value: "<100ms", label: "Detection Speed", icon: Zap },
    { value: "99.9%", label: "Accuracy Rate", icon: Activity },
    { value: "24/7", label: "Monitoring", icon: Lock }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-neutral-50 to-white border-t border-neutral-100" aria-labelledby="security-features-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-red-100 text-red-700 px-4 py-1">
            NEW SECURITY FEATURES
          </Badge>
          <h2 id="security-features-heading" className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
            Enterprise-Grade AI Security
          </h2>
          <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
            Protect your AI agents from prompt injections, data exfiltration, and malicious attacks 
            with our advanced threat detection and real-time monitoring capabilities.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border-2 hover:shadow-xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg ${feature.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {feature.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-semibold text-neutral-900">
                    {feature.title}
                  </CardTitle>
                  <p className="text-neutral-600 mt-2">
                    {feature.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feature.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-center text-sm text-neutral-700">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mr-3 flex-shrink-0" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Stats Bar */}
        <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-2">
                    <Icon className="w-5 h-5 text-primary opacity-70" />
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">{stat.value}</div>
                  <div className="text-sm text-neutral-600">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-neutral-600">
            <Shield className="w-4 h-4" />
            <span>Protecting AI agents for enterprises worldwide</span>
          </div>
        </div>
      </div>
    </section>
  );
}
import { UserPlus, Eye, Shield, Code, BarChart3, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const demoSteps = [
  {
    icon: UserPlus,
    title: "1. Quick Registration",
    description: "Sign up in under 30 seconds with email verification. No credit card required for the free tier with 1,000 logs per month.",
    screenshotAlt: "Trasor.io registration page showing simple email signup form with enterprise-grade security options",
    screenshotPlaceholder: "📝 Registration Page Screenshot"
  },
  {
    icon: Eye,
    title: "2. Instant Dashboard Access",
    description: "View your real-time audit trail with cryptographic integrity verification, activity timelines, and threat detection alerts.",
    screenshotAlt: "Trasor.io dashboard displaying audit logs, chain integrity status, and real-time monitoring widgets",
    screenshotPlaceholder: "📊 Dashboard Overview Screenshot"
  },
  {
    icon: Shield,
    title: "3. AI Antivirus Protection",
    description: "Monitor prompt injection attempts, role-based access violations, and security anomalies with our AI-powered threat detection.",
    screenshotAlt: "Trasor.io security features page showing AI antivirus dashboard with threat detection and prompt injection scanning",
    screenshotPlaceholder: "🛡️ Security Features Screenshot"
  },
  {
    icon: Code,
    title: "4. Simple Integration",
    description: "Add our Python or Node.js SDK to your AI agents in minutes. One line of code starts logging immutable audit trails.",
    screenshotAlt: "Trasor.io API documentation showing Python and Node.js SDK integration examples with code snippets",
    screenshotPlaceholder: "💻 Integration Guide Screenshot"
  },
  {
    icon: BarChart3,
    title: "5. Scale with Confidence",
    description: "Choose from flexible pricing tiers designed for teams of all sizes, from startups to enterprise deployments.",
    screenshotAlt: "Trasor.io pricing page displaying different plans from free tier to enterprise with feature comparisons",
    screenshotPlaceholder: "💰 Pricing Plans Screenshot"
  }
];

export default function DemoSection() {
  return (
    <section className="py-20 bg-white" data-testid="demo-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4" data-testid="demo-section-title">
            See Trasor.io in Action
          </h2>
          <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-6">
            From registration to enterprise deployment in minutes. Here's exactly how Trasor.io works to secure your AI workflows.
          </p>
          <p className="text-base text-neutral-500 max-w-2xl mx-auto">
            Follow the complete user journey that thousands of developers and enterprises trust for their AI governance needs.
          </p>
        </div>

        <div className="space-y-16" data-testid="demo-walkthrough">
          {demoSteps.map((step, index) => (
            <div 
              key={index} 
              className={`flex flex-col lg:flex-row items-center gap-8 lg:gap-12 ${
                index % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
              data-testid={`demo-step-${index + 1}`}
            >
              {/* Content */}
              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-semibold text-neutral-900">
                    {step.title}
                  </h3>
                </div>
                
                <p className="text-lg text-neutral-600 leading-relaxed">
                  {step.description}
                </p>
                
                {index === 0 && (
                  <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Link href="/register" title="Start your free Trasor.io account">
                      <Button 
                        size="lg" 
                        className="bg-primary text-white hover:bg-primary/90 px-6 py-3"
                        data-testid="demo-register-button"
                      >
                        Start Free Account
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/pricing" title="View Trasor.io pricing plans">
                      <Button 
                        variant="outline" 
                        size="lg"
                        className="text-primary border-primary hover:bg-primary hover:text-white px-6 py-3"
                        data-testid="demo-pricing-button"
                      >
                        View Pricing
                      </Button>
                    </Link>
                  </div>
                )}
                
                {index === 3 && (
                  <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Link href="/sdk" title="Access Trasor.io SDK documentation">
                      <Button 
                        size="lg" 
                        className="bg-primary text-white hover:bg-primary/90 px-6 py-3"
                        data-testid="demo-sdk-button"
                      >
                        View SDK Docs
                        <Code className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/api-docs" title="Explore Trasor.io API documentation">
                      <Button 
                        variant="outline" 
                        size="lg"
                        className="text-primary border-primary hover:bg-primary hover:text-white px-6 py-3"
                        data-testid="demo-api-button"
                      >
                        API Reference
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Screenshot Placeholder */}
              <div className="flex-1 w-full">
                <div 
                  className="relative bg-neutral-100 border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center min-h-[300px] flex flex-col items-center justify-center transition-colors hover:bg-neutral-50"
                  data-testid={`demo-screenshot-${index + 1}`}
                >
                  <div className="text-6xl mb-4 opacity-60">
                    {step.screenshotPlaceholder.split(' ')[0]}
                  </div>
                  <h4 className="text-lg font-medium text-neutral-700 mb-2">
                    {step.screenshotPlaceholder}
                  </h4>
                  <p className="text-sm text-neutral-500 max-w-sm mx-auto leading-relaxed">
                    {step.screenshotAlt}
                  </p>
                  
                  {/* Corner indicator */}
                  <div className="absolute top-3 right-3 w-3 h-3 bg-accent rounded-full opacity-50"></div>
                  
                  {/* Decorative elements */}
                  <div className="absolute -z-10 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-xl"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16 pt-12 border-t border-neutral-200" data-testid="demo-cta">
          <h3 className="text-2xl font-semibold text-neutral-900 mb-4">
            Ready to Secure Your AI Workflows?
          </h3>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto mb-8">
            Join thousands of developers and enterprises who trust Trasor.io for their AI governance and compliance needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" title="Create your free Trasor.io account">
              <Button 
                size="lg" 
                className="bg-primary text-white hover:bg-primary/90 px-8 py-3 text-base font-medium"
                data-testid="demo-final-register-button"
              >
                Start Free - 1,000 Logs/Month
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard" title="Explore the Trasor.io dashboard">
              <Button 
                variant="outline" 
                size="lg"
                className="text-primary border-primary hover:bg-primary hover:text-white px-8 py-3 text-base font-medium"
                data-testid="demo-dashboard-button"
              >
                Explore Dashboard
                <Eye className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-neutral-500">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-accent" />
              <span>Enterprise-Grade Security</span>
            </div>
            <div className="flex items-center gap-2">
              <span>🚀</span>
              <span>2-Minute Setup</span>
            </div>
            <div className="flex items-center gap-2">
              <span>✅</span>
              <span>SOC2 & ISO27001 Ready</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CheckCircle, Zap, Shield, BarChart3, Users, Star, Loader2, Gift } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Check for payment cancelled on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'cancelled') {
      toast({
        title: "Payment cancelled",
        description: "Your payment was cancelled. You can try again whenever you're ready.",
      });
      // Clean up the URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const plans = [
    {
      name: "Free (Community)",
      slug: "free",
      monthlyPrice: 0,
      annualPrice: 0,
      description: "Experiment with AI Antivirus\n\nPerfect for pilots, hobby projects, and early-stage testing. Get basic audit logging plus a taste of Trasor's Antivirus for AI — detect common prompt injections and see alerts in your dashboard.",
      features: [
        "1,000 API logs/month",
        "7-day log retention",
        "Verified by Trasor badge (Free)",
        "Full SDK access (Node.js & Python)",
        "Basic email support",
        "One-click no-code integrations",
        "Basic analytics (logs + success rate)"
      ],
      cta: "Get Started Free",
      ctaVariant: "outline" as const,
      icon: Gift,
      popular: false,
      hasTrial: false,
      isFree: true,
      isCustom: false,
      payAsYouGo: undefined
    },
    {
      name: "Starter (Developer)",
      slug: "starter",
      monthlyPrice: 19,
      annualPrice: 19 * 10, // 2 months free
      description: "Build with protection switched on\n\nIdeal for developers and small teams who want affordable, reliable security. Includes full Antivirus signature scanning, real-time alerts, and extended retention — so your agent projects start safe from day one.",
      features: [
        "5,000 API logs/month",
        "Priority support",
        "Audit chain verification included",
        "Early access to SDK updates",
        "45-day log retention",
        "Advanced analytics dashboard",
        "Email notifications"
      ],
      cta: "Start Starter",
      ctaVariant: "outline" as const,
      icon: Zap,
      popular: false,
      hasTrial: true,
      isCustom: false,
      payAsYouGo: undefined
    },
    {
      name: "Pro (Team)",
      slug: "pro",
      monthlyPrice: 49,
      annualPrice: 49 * 10, // 2 months free
      description: "Production-ready Antivirus for AI\n\nDesigned for growing teams scaling AI in production. Combines signature scanning with anomaly detection, automated alerts, and quarantine mode — giving you peace of mind that your agents can't be hijacked.",
      features: [
        "20,000 API logs/month",
        "Priority support",
        "Audit chain verification included",
        "Early access to SDK updates",
        "90-day log retention",
        "Advanced analytics dashboard",
        "Email notifications"
      ],
      cta: "Start Pro",
      ctaVariant: "default" as const,
      icon: Shield,
      popular: true,
      hasTrial: true,
      isCustom: false,
      payAsYouGo: undefined
    },
    {
      name: "Scale (Enterprise)",
      slug: "scale",
      monthlyPrice: 149,
      annualPrice: 149 * 10, // 2 months free
      description: "Enterprise Antivirus & Compliance\n\nFor mature platforms and regulated industries. Includes the full Antivirus suite with custom rules, RBAC, ISO 42001 compliance mapping, SOC2-ready audit trails, and dedicated enterprise support.",
      features: [
        "100,000 API logs/month",
        "Priority SLA guarantee",
        "Usage analytics dashboard",
        "Full API access",
        "Unlimited log retention",
        "Custom webhook integrations",
        "Dedicated Slack channel"
      ],
      cta: "Start Scale",
      ctaVariant: "default" as const,
      icon: BarChart3,
      popular: false,
      hasTrial: true,
      isCustom: false,
      payAsYouGo: undefined
    }
  ];

  const enterprisePlan = {
    name: "Enterprise",
    slug: "enterprise",
    monthlyPrice: null,
    annualPrice: null,
    description: "Enterprise Antivirus & Compliance\n\nFor mature platforms and regulated industries. Includes the full Antivirus suite with custom rules, RBAC, ISO 42001 compliance mapping, SOC2-ready audit trails, and dedicated enterprise support.",
    features: [
      "100k+ logs/month",
      "Dedicated account manager",
      "Custom SLAs",
      "Compliance assistance (SOC 2 / ISO 27001 readiness)",
      "Custom integrations",
      "On-premise deployment options",
      "24/7 priority support"
    ],
    cta: "Contact Sales",
    ctaVariant: "outline" as const,
    icon: Users,
    popular: false,
    isCustom: true
  };

  const formatPrice = (price: number | null, period: "monthly" | "annual") => {
    if (price === null) return "Custom";
    if (price === 0) return "£0";
    
    if (period === "annual") {
      const monthlyEquivalent = price / 12;
      return `£${monthlyEquivalent.toFixed(0)}/mo`;
    }
    
    return `£${price}/mo`;
  };

  const calculateSavings = (monthlyPrice: number, annualPrice: number) => {
    const monthlyCost = monthlyPrice * 12;
    const savings = monthlyCost - annualPrice;
    return savings;
  };

  const handleSubscribe = async (planSlug: string) => {
    // Check if user is authenticated
    if (!user) {
      toast({
        title: "Sign up to continue",
        description: "Create your account to start your 7-day free trial.",
      });
      // Redirect to register with the selected plan
      navigate(`/register?plan=${planSlug}`);
      return;
    }

    setLoadingPlan(planSlug);

    try {
      const response = await apiRequest("POST", "/api/v1/billing/create-checkout-session", 
        { plan: planSlug }
      );
      
      const data = await response.json();
      
      if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Checkout failed",
        description: error instanceof Error ? error.message : "Failed to create checkout session. Please try again.",
        variant: "destructive",
      });
      setLoadingPlan(null);
    }
  };

  return (
    <TooltipProvider>
      <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900">Antivirus for AI, Built for Every Team</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Start free, scale securely. Whether you're testing a side project or running production agents, Trasor has a plan that fits.
            </p>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-[-5px] mb-[-5px] pt-[0px] pb-[0px]">
        {/* Annual/Monthly Toggle */}
        <div className="flex items-center justify-center mt-[61px] mb-[61px]">
          <div className="flex items-center space-x-3">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-primary' : 'text-neutral-600'}`}>
              Monthly
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`text-sm font-medium ${isAnnual ? 'text-primary' : 'text-neutral-600'}`}>
              Annual
            </span>
            <Badge className="ml-2 bg-[#0427d9] text-white">
              Save 2 months
            </Badge>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const currentPrice = isAnnual ? plan.annualPrice : plan.monthlyPrice;
            const savings = plan.monthlyPrice && plan.annualPrice ? calculateSavings(plan.monthlyPrice, plan.annualPrice) : 0;
            
            return (
              <Card 
                key={plan.slug} 
                className={`relative ${plan.popular ? 'border-primary shadow-lg scale-105' : 'border-neutral-200'} transition-all duration-200 hover:shadow-lg`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-white px-4 py-1 flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mt-[18px] mb-[18px]">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-lg font-semibold">{plan.name}</CardTitle>
                  {plan.hasTrial && (
                    <Badge className="mt-2 bg-[#184bcd] text-white">
                      7-day free trial
                    </Badge>
                  )}
                  {plan.isFree && (
                    <Badge className="mt-2 bg-green-600 text-white">
                      Always Free
                    </Badge>
                  )}
                  
                  <div className="mt-4">
                    <div className="text-3xl font-bold text-neutral-900">
                      {formatPrice(currentPrice, isAnnual ? "annual" : "monthly")}
                    </div>
                    {!plan.isCustom && (
                      <div className="text-sm text-neutral-600 mt-1">
                        {isAnnual && plan.monthlyPrice ? `billed annually (£${plan.annualPrice})` : 'per month'}
                      </div>
                    )}
                    {isAnnual && savings > 0 && (
                      <div className="text-sm text-accent font-medium mt-1">
                        Save £{savings}/year
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="mb-6">
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>
                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <CheckCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-neutral-700">{feature}</span>
                      </div>
                    ))}
                  </div>



                  <Button 
                    className={`w-full ${plan.isFree ? 'bg-primary text-white hover:bg-primary/90' : 'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input hover:bg-accent hover:text-accent-foreground h-11 rounded-md px-8 text-[#ffffff] bg-[#002399]'}`}
                    variant={plan.ctaVariant}
                    size="lg"
                    disabled={loadingPlan === plan.slug}
                    onClick={() => {
                      if (plan.slug === 'free') {
                        // Navigate to registration for free plan
                        navigate("/register");
                      } else {
                        handleSubscribe(plan.slug);
                      }
                    }}
                  >
                    {loadingPlan === plan.slug ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      plan.cta
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Enterprise Plan Banner */}
        <div className="mt-12">
          <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
            <CardContent className="p-8">
              <div className="flex flex-col lg:flex-row items-center gap-8">
                {/* Left: Icon and Title */}
                <div className="flex items-center gap-4 lg:w-1/3">
                  <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-neutral-900">{enterprisePlan.name}</h3>
                    <p className="text-lg text-primary font-medium">Custom Pricing</p>
                  </div>
                </div>

                {/* Center: Description and Features */}
                <div className="lg:w-1/2">
                  <p className="text-neutral-600 mb-4">{enterprisePlan.description}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {enterprisePlan.features.slice(0, 6).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                        <span className="text-sm text-neutral-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: CTA */}
                <div className="lg:w-1/6 flex justify-center">
                  <Button 
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-white px-8"
                    onClick={() => {
                      toast({
                        title: "Enterprise plan",
                        description: "Please contact our sales team for enterprise pricing and custom requirements.",
                      });
                    }}
                  >
                    {enterprisePlan.cta}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <div className="mt-16 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-semibold text-neutral-900 mb-4">
              Questions about pricing?
            </h2>
            <p className="text-neutral-600 mb-6">
              All plans include secure hash-chained audit logs, API access, and basic support. 
              Upgrade or downgrade at any time. No setup fees.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">Enterprise Ready</h3>
                <p className="text-sm text-neutral-600">
                  SOC 2 and ISO 27001 compliance assistance for enterprise customers
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">Fast Integration</h3>
                <p className="text-sm text-neutral-600">
                  Get started in minutes with our Python SDK and REST API
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-2">Scalable</h3>
                <p className="text-sm text-neutral-600">
                  From prototype to production, our infrastructure scales with you
                </p>
              </div>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" size="lg">
                View Documentation
              </Button>
              <Button variant="outline" size="lg">
                Contact Sales
              </Button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </TooltipProvider>
  );
}
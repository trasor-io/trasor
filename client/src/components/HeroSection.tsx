import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowRight, CheckCircle, ChevronDown, LayoutDashboard, Lock, Shield, Zap, Eye, FileCheck } from "lucide-react";
import { Link } from "wouter";
import { PrivacyDisclaimer } from "@/components/PrivacyDisclaimer";
import dashboardScreenshot from "@assets/Screenshot 2025-07-17 123714_1752781537215.png";

export default function HeroSection() {
  return (
    <TooltipProvider>
      <section className="min-h-screen bg-white pt-[73px] pb-[73px] mt-[-86px] mb-[-86px]" aria-labelledby="hero-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-27px] mb-[-27px] pt-[61px] pb-[61px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center mt-[44px] mb-[44px]">
          {/* Left Column - Content */}
          <div className="space-y-8 lg:pr-8">
            <header className="space-y-4">
              <h1 id="hero-heading" className="text-4xl md:text-5xl font-semibold text-neutral-900 leading-tight">
                AI Antivirus & Governance Platform
              </h1>
              <p className="text-lg md:text-xl text-neutral-600 leading-relaxed">
                Real-time protection for AI agents with antivirus-style threat detection, prompt injection scanning, role-based controls, and tamper-proof audit trails. SOC2-ready and ISO-aligned for enterprise compliance.
              </p>
            </header>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <Link href="/register" title="Register for Trasor.io - Create your free account">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="lg" 
                      className="bg-primary text-white hover:bg-primary/90 hover:shadow-lg transition-all duration-200 px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
                    >
                      Get Started for Free
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Create your free account and start with 1,000 logs/month - no credit card required</p>
                  </TooltipContent>
                </Tooltip>
              </Link>
              
              <Link href="/pricing" title="Trasor.io Pricing Plans - View all plans and pricing options">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="lg"
                      className="text-primary border-primary hover:bg-primary hover:text-white px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
                    >
                      View Pricing
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Explore our pricing plans - from free to enterprise scale</p>
                  </TooltipContent>
                </Tooltip>
              </Link>
              
              <Link href="/dashboard" title="Trasor.io Dashboard - View your audit logs and analytics">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="lg"
                      className="text-primary hover:bg-muted hover:text-primary border border-muted px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
                    >
                      Dashboard
                      <LayoutDashboard className="ml-2 h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Access your audit logs, analytics, and account settings</p>
                  </TooltipContent>
                </Tooltip>
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 text-sm text-neutral-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-accent" />
                <span>Immutable Logs</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-accent" />
                <span>SOC2 / ISO27001 Friendly</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-accent" />
                <span>Real‑time Insights</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-accent" />
                <span>Privacy by Design</span>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/api-docs" title="Trasor.io API Documentation - Complete developer reference" className="flex items-center gap-2 text-primary hover:text-primary/80 underline underline-offset-2">
                  <FileCheck className="h-4 w-4" />
                  <span>API Docs</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column - Screenshot */}
          <div className="relative lg:pl-4 mt-8 lg:mt-0">
            <div className="relative bg-neutral-100 rounded-lg shadow-2xl overflow-hidden">
              <img 
                src={dashboardScreenshot} 
                alt="Trasor.io Dashboard showing audit trail and chain integrity"
                className="w-full h-auto"
              />
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -bottom-4 -left-4 w-72 h-72 bg-accent/10 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="flex justify-center mt-12">
          <ChevronDown 
            className="w-12 h-12 text-primary animate-bounce"
            style={{
              animation: "float 2s ease-in-out infinite"
            }}
          />
        </div>
      </div>
      </section>
    </TooltipProvider>
  );
}
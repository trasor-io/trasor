import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowRight, CheckCircle, ChevronDown, LayoutDashboard, Lock, Shield, Zap, Eye, FileCheck } from "lucide-react";
import { Link } from "wouter";
import { PrivacyDisclaimer } from "@/components/PrivacyDisclaimer";
import aiDashboardBackground from "@assets/generated_images/ai_dashboard_background.png";

export default function HeroSection() {
  return (
    <TooltipProvider>
      <section 
        className="min-h-screen relative overflow-hidden pt-[73px] pb-[73px] mt-[-86px] mb-[-86px]" 
        aria-labelledby="hero-heading"
        style={{
          backgroundImage: `url(${aiDashboardBackground})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Background overlay for better text readability */}
        <div className="absolute inset-0 bg-black/50 dark:bg-black/70"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-27px] mb-[-27px] pt-[61px] pb-[61px]">
          <div className="flex items-center justify-center min-h-screen">
            {/* Content with shaded background */}
            <div className="text-center max-w-4xl mx-auto">
              {/* Shaded background for text */}
              <div className="bg-black/60 dark:bg-black/80 backdrop-blur-sm rounded-2xl p-8 md:p-12 shadow-2xl border border-white/10">
                <header className="space-y-6 mb-8">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <Shield className="h-8 w-8 text-blue-400" />
                    <span className="text-2xl font-bold text-white">Trasor.io</span>
                  </div>
                  
                  <h1 id="hero-heading" className="text-4xl md:text-6xl font-bold text-white leading-tight">
                    The World's First
                    <span className="block text-green-400 mt-2">AI Antivirus Engine</span>
                  </h1>
                  
                  <p className="text-lg md:text-xl text-gray-100 leading-relaxed max-w-3xl mx-auto">
                    Advanced threat detection and governance for your AI workflows
                  </p>
                </header>

                {/* Key features */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-left">
                  <div className="flex items-center gap-3 text-white">
                    <Zap className="h-5 w-5 text-blue-400 flex-shrink-0" />
                    <span>Real-time AI threat detection</span>
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <Shield className="h-5 w-5 text-blue-400 flex-shrink-0" />
                    <span>Enterprise-grade security</span>
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <FileCheck className="h-5 w-5 text-blue-400 flex-shrink-0" />
                    <span>Comprehensive audit trails</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link href="/register" title="Register for Trasor.io - Create your free account">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          size="lg" 
                          className="bg-green-600 text-white hover:bg-green-700 hover:shadow-lg transition-all duration-200 px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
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
                          className="text-white border-white hover:bg-white hover:text-black px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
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
                          className="text-white hover:bg-white/20 border border-white/30 px-8 py-3 text-base font-medium h-12 w-full sm:w-auto"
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

                {/* Additional features */}
                <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-300 mt-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span>Immutable Logs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-400" />
                    <span>SOC2 / ISO27001 Ready</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-green-400" />
                    <span>Privacy by Design</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href="/api-docs" title="Trasor.io API Documentation - Complete developer reference" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 underline underline-offset-2">
                      <FileCheck className="h-4 w-4" />
                      <span>API Docs</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
            <ChevronDown 
              className="w-12 h-12 text-white animate-bounce"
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
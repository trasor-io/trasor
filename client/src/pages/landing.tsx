import HeroSection from "@/components/HeroSection";
import SecurityFeaturesSection from "@/components/SecurityFeaturesSection";
import AntivirusMarketingSection from "@/components/AntivirusMarketingSection";
import FeaturesSection from "@/components/FeaturesSection";
import A2AEnhancementSection from "@/components/A2AEnhancementSection";
import IntegrationShowcaseSection from "@/components/IntegrationShowcaseSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import DemoSection from "@/components/DemoSection";
import ComplianceSection from "@/components/ComplianceSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import AcademySection from "@/components/AcademySection";
import SignupSection from "@/components/SignupSection";
import { PrivacyDisclaimer } from "@/components/PrivacyDisclaimer";
import BackToTop from "@/components/BackToTop";
import logoImage from "@assets/Trasor (1200 x 400 px)_1752862338834.png";

export default function Landing() {
  return (
    <main id="main-content" role="main">
      <HeroSection />
      {/* Logo Section */}
      <section className="py-16 bg-white mt-[-47px] mb-[-47px] pt-[12px] pb-[12px]" aria-labelledby="logo-heading">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-[0px] pb-[0px] mt-[-69px] mb-[-69px]">
          <h2 id="logo-heading" className="sr-only">Trasor.io Company Logo</h2>
          <img 
            src={logoImage} 
            alt="Trasor.io - Trust Infrastructure for AI Workflows" 
            className="mx-auto h-48 md:h-64 object-contain"
          />
        </div>
      </section>
      <SecurityFeaturesSection />
      <AntivirusMarketingSection />
      <FeaturesSection />
      <A2AEnhancementSection />
      <IntegrationShowcaseSection />
      <HowItWorksSection />
      <DemoSection />
      <ComplianceSection />
      <TestimonialsSection />
      <AcademySection />
      <SignupSection />
      
      {/* Copyright Footer */}
      <footer className="bg-neutral-50 py-8 border-t border-neutral-200" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <PrivacyDisclaimer variant="footer" />
            
            {/* Footer Navigation Links */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-neutral-600 mb-4">
              <a href="/dashboard" title="Trasor.io Dashboard - Access your audit trail analytics" className="hover:text-primary underline">Dashboard</a>
              <a href="/api-docs" title="Trasor.io API Documentation - Complete developer reference" className="hover:text-primary underline">API Docs</a>
              <a href="/sdk" title="Trasor.io SDK Documentation - Integration guides for Python and Node.js" className="hover:text-primary underline">SDK</a>
              <a href="/quick-start" title="Trasor.io Quick Start Guide - Get started in minutes" className="hover:text-primary underline">Quick Start</a>
              <a href="/trasor-academy" title="Trasor Academy - Learn multi-agent system design with our FREE 8-hour course" className="hover:text-primary underline">Academy</a>
              <a href="/pricing" title="Trasor.io Pricing Plans - Find the perfect plan for your needs" className="hover:text-primary underline">Pricing</a>
              <a href="/support" title="Trasor.io Support - Get help and documentation" className="hover:text-primary underline">Support</a>
              <a href="/privacy-policy" title="Trasor.io Privacy Policy - How we protect your data" className="hover:text-primary underline">Privacy Policy</a>
            </div>
            
            <p className="text-sm text-neutral-600">
              Copyright 2025 <a href="/" title="Trasor.io - Audit Infrastructure for AI Agent Workflows" className="hover:text-primary underline">Trasor.io</a> - All Rights Reserved
            </p>
          </div>
        </div>
      </footer>
      <BackToTop />
    </main>
  );
}
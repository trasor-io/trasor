import { Button } from "@/components/ui/button";
import { ArrowRight, Shield } from "lucide-react";
import { Link } from "wouter";

export default function SignupSection() {
  return (
    <section id="signup-section" className="py-20 bg-muted">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-semibold text-primary mb-4">
          Start Building Trust Today
        </h2>
        <p className="text-lg text-muted-foreground mb-8">
          Join developers making their AI systems transparent, verifiable, and compliant.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/register" title="Register for Trasor.io - Create your free account">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 hover:shadow-lg transition-all duration-200 text-white"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <Link href="/pricing" title="View Trasor.io pricing plans - Find the perfect plan for your needs">
            <Button 
              variant="outline"
              size="lg" 
              className="border-primary text-primary hover:bg-primary hover:text-white"
            >
              View Pricing
            </Button>
          </Link>
          <Link href="/demo" title="Try our A2A Demo with Trasor.io">
            <Button 
              variant="ghost"
              size="lg" 
              className="text-primary hover:bg-muted"
            >
              A2A Demo
            </Button>
          </Link>
        </div>

        <p className="text-sm text-neutral-500 mt-6">
          Free to start • No credit card required • 
          <Link href="/pricing" title="View all pricing plans" className="underline hover:text-neutral-700 ml-1">
            See all plans
          </Link>
           • 
          <Link href="/privacy-policy" title="Trasor.io Privacy Policy - How we protect your data" className="underline hover:text-neutral-700 ml-1">
            Privacy-first
          </Link>
        </p>
      </div>
    </section>
  );
}
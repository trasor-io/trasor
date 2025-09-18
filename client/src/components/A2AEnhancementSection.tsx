import { Shield, Settings, Eye, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const a2aFeatures = [
  {
    icon: Shield,
    title: "Secure",
    description: "Authenticated, encrypted, tamper‑proof"
  },
  {
    icon: Settings,
    title: "Controlled",
    description: "Apply communication policies via JSON or no‑code rules"
  },
  {
    icon: Eye,
    title: "Visible",
    description: "Live traffic dashboards with success, pending, and failure metrics"
  },
  {
    icon: RotateCcw,
    title: "Auditable",
    description: "Replay entire workflows, step by step"
  }
];

export default function A2AEnhancementSection() {
  return (
    <section className="py-20 bg-gradient-to-r from-primary/5 to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            🔥 New: A2A Protocol Layer
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Take Transparency to the Next Level
          </h2>
          <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-8">
            As agents increasingly collaborate, trust can't stop at individual logs. Trasor's A2A Protocol Layer ensures that every agent‑to‑agent interaction is secure, controlled, visible, and auditable.
          </p>
          <p className="text-lg text-neutral-700 font-medium">
            👉 Think of it as HTTPS for multi‑agent ecosystems — secure, verifiable, and auditable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {a2aFeatures.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                🔒 {feature.title}
              </h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/a2a-demo">
            <Button 
              size="lg" 
              className="bg-primary text-white hover:bg-primary/90 hover:shadow-lg transition-all duration-200 px-8 py-3 text-base font-medium h-12"
            >
              See A2A in Action
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
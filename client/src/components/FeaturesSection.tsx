import { Shield, Code, BarChart3, Puzzle, ShieldCheck, Brain, Cpu } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Immutable by Design",
    description: "Every log entry is cryptographically linked, forming an unbreakable chain of trust."
  },
  {
    icon: Code,
    title: "API‑First, Developer‑Ready",
    description: "Simple REST API and SDKs for Python, Node.js, and more. Integrate in minutes."
  },
  {
    icon: BarChart3,
    title: "Real‑Time Monitoring",
    description: "Track agent behaviour, spot anomalies, and audit decisions from one dashboard."
  },
  {
    icon: ShieldCheck,
    title: "Compliance‑Ready",
    description: "Align with SOC2 and ISO27001 standards without reinventing the wheel."
  }
];

export default function FeaturesSection() {
  return (
    <section className="py-20 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[0px] pb-[0px] mt-[42px] mb-[42px]">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Why Trasor.io?
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Because AI agents need more than speed — they need security, governance, and trust.
          </p>
          <p className="text-base text-neutral-600 max-w-3xl mx-auto mt-4">
            Trasor.io was built from the ground up for AI developers and teams who require transparency, compliance, and verifiable workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-neutral-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
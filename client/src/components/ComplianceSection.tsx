import { Shield, FileText, Lock, Download } from "lucide-react";

const complianceFeatures = [
  {
    icon: Shield,
    title: "SOC2‑ready & ISO27001‑aligned logging",
    description: "Built-in compliance frameworks"
  },
  {
    icon: FileText,
    title: "Exportable audit reports",
    description: "Ready for auditors and stakeholders"
  },
  {
    icon: Lock,
    title: "Secure, ephemeral request processing",
    description: "Privacy-first by design"
  },
  {
    icon: Download,
    title: "Zero data sharing, selling, or hidden tracking",
    description: "Your data stays yours"
  }
];

export default function ComplianceSection() {
  return (
    <section className="py-20 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Compliance Without the Headaches
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Trasor.io is built privacy‑first and compliance‑ready.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {complianceFeatures.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-neutral-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
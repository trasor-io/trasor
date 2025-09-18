import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const integrations = [
  "CrewAI", "LangChain", "AutoGPT", "Replit AI", "Lovable", "Cursor", "n8n", "Make.com"
];

export default function IntegrationShowcaseSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Seamless Integration With Your Tools
          </h2>
          <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-8">
            Trasor.io fits naturally into modern agent workflows — whether you're coding or building no‑code.
          </p>
        </div>

        {/* Integration Grid */}
        <div className="flex flex-wrap justify-center items-center gap-6 mb-12">
          {integrations.map((integration, index) => (
            <div key={index} className="bg-neutral-50 px-4 py-2 rounded-lg border border-neutral-200">
              <span className="text-neutral-700 font-medium text-sm md:text-base">
                {integration}
              </span>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/sdk">
            <Button 
              size="lg" 
              className="bg-primary text-white hover:bg-primary/90 hover:shadow-lg transition-all duration-200 px-8 py-3 text-base font-medium h-12"
            >
              View Integration Guides
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
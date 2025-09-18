import { Bot, Shield, FileText, Lock, CheckCircle } from "lucide-react";

export default function HowItWorksSection() {
  return (
    <section className="py-20 bg-neutral-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            How Trasor Works (Explained Simply)
          </h2>
        </div>
        
        <div className="space-y-6 text-neutral-700">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-lg mb-4">
              👋 Imagine a team of robot helpers (AI agents) working for you.
            </p>
            <p className="text-neutral-600 mb-4">
              They're fast, but without oversight, you can't easily answer:
            </p>
            <ul className="space-y-2 ml-6 text-neutral-600">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Who did what, and when?</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Did they do it correctly?</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Can I prove it later?</span>
              </li>
            </ul>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-6 h-6 text-accent" />
              <p className="text-lg font-semibold text-accent">
                With Trasor.io, every action is logged in an immutable, tamper‑proof diary.
              </p>
            </div>
            <p className="text-neutral-700">
              If challenged, you can say with confidence: "Here's exactly what happened — and I can prove it."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
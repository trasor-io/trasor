import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Cookie, Globe, Lock } from "lucide-react";

export default function Privacy() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-neutral-900">Privacy & Cookies</h1>
          <p className="text-lg text-neutral-600">
            Your privacy matters to us. Here's how we protect and handle your data.
          </p>
        </div>

        <div className="grid gap-6">
          {/* Privacy Policy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Privacy Policy
              </CardTitle>
              <CardDescription>Last updated: 15/07/25</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-neutral-700">
                At Trasor.io, we respect your privacy. This policy explains what information we collect, how we use it, and your rights.
              </p>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">🔍 What we collect:</h3>
                  <ul className="space-y-1 text-neutral-700 ml-4">
                    <li>• <strong>Account info:</strong> Name, email (if you sign up)</li>
                    <li>• <strong>Audit logs:</strong> Data you or your app submits to us</li>
                    <li>• <strong>Usage info:</strong> IP address, browser type, pages visited (standard analytics)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">⚙️ How we use your data:</h3>
                  <ul className="space-y-1 text-neutral-700 ml-4">
                    <li>• To provide our service (audit trails)</li>
                    <li>• To improve our platform</li>
                    <li>• To communicate important updates or security alerts</li>
                    <li>• <strong>We never sell your data.</strong></li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">🔒 Security:</h3>
                  <p className="text-neutral-700">
                    We store your data securely using industry best practices (encryption, access controls).
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">⚖️ Legal bases for processing (GDPR):</h3>
                  <p className="text-neutral-700 mb-2">We process your data under:</p>
                  <ul className="space-y-1 text-neutral-700 ml-4">
                    <li>• <strong>Contract:</strong> To deliver the service you requested</li>
                    <li>• <strong>Legitimate interest:</strong> To improve Trasor.io</li>
                    <li>• <strong>Consent:</strong> When you explicitly provide it (e.g., marketing emails)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">🌍 International transfers:</h3>
                  <p className="text-neutral-700">
                    We may process your data outside your country (e.g., servers in the US). 
                    If you're in the EU/UK, we use safeguards (e.g., standard contractual clauses).
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">👤 Your rights:</h3>
                  <p className="text-neutral-700 mb-2">You can request:</p>
                  <ul className="space-y-1 text-neutral-700 ml-4">
                    <li>• Access to your data</li>
                    <li>• Correction</li>
                    <li>• Deletion</li>
                    <li>• Data portability</li>
                    <li>• To object or restrict processing</li>
                  </ul>
                  <p className="text-neutral-700 mt-2">
                    <strong>Contact:</strong> support@trasor.io
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">📅 Data retention:</h3>
                  <p className="text-neutral-700">
                    We keep your data only as long as needed to provide the service or comply with legal obligations.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-900 mb-2">📢 CCPA/LGPD/Global:</h3>
                  <p className="text-neutral-700">
                    If you're a California or Brazil resident, you have similar rights under CCPA and LGPD — and we respect them globally.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cookie Policy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cookie className="w-5 h-5 text-primary" />
                Cookie Policy
              </CardTitle>
              <CardDescription>Last updated: 15/07/25</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-neutral-700">
                Trasor.io uses cookies to:
              </p>
              <ul className="space-y-1 text-neutral-700 ml-4">
                <li>• Help our site work properly (essential cookies)</li>
                <li>• Collect analytics (optional, e.g., Google Analytics)</li>
              </ul>
              <div>
                <h3 className="font-semibold text-neutral-900 mb-2">Consent:</h3>
                <p className="text-neutral-700">
                  We only set optional cookies if you accept them. You can manage preferences via our cookie banner.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* GDPR Compliance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                GDPR Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-neutral-700">
                We're committed to GDPR compliance and protecting your rights.
              </p>
              <div>
                <h3 className="font-semibold text-neutral-900 mb-2">✅ We:</h3>
                <ul className="space-y-1 text-neutral-700 ml-4">
                  <li>• Only collect what we need</li>
                  <li>• Store your data securely</li>
                  <li>• Allow access, correction, deletion upon request</li>
                  <li>• Support data portability</li>
                  <li>• Use safeguards for international transfers</li>
                </ul>
              </div>
              <p className="text-neutral-700">
                For questions or to exercise your rights, contact: <strong>support@trasor.io</strong>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
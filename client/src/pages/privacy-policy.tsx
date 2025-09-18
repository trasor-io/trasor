import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-green-600" />
              <h1 className="text-2xl font-bold text-neutral-900">Privacy Policy</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Privacy Promise Banner */}
        <Card className="mb-8 border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-green-900 mb-2">Our Privacy Promise</h2>
                <p className="text-green-800 text-lg leading-relaxed">
                  Trasor.io does not store, share, or sell any user data. All requests are ephemeral and are processed securely. We respect your privacy.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy Policy Content */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Privacy Policy for Trasor.io</CardTitle>
            <p className="text-sm text-neutral-500">Last updated: January 19, 2025</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">1. Information We Collect</h3>
              <p className="text-neutral-700 leading-relaxed mb-4">
                At Trasor.io, we collect minimal information necessary to provide our audit logging service:
              </p>
              <ul className="space-y-2">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Account information: email address, name, and secure API keys</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Audit log data: timestamps, agent IDs, actions, and metadata you submit</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Usage analytics: API calls, feature usage, and system performance metrics</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">2. How We Use Your Information</h3>
              <p className="text-neutral-700 leading-relaxed mb-4">
                We use your information solely to:
              </p>
              <ul className="space-y-2">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Provide audit logging and chain verification services</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Authenticate API requests and prevent unauthorized access</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Monitor system performance and improve our service</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Send essential service notifications and security updates</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">3. Data Sharing and Sale</h3>
              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                <p className="text-neutral-800 font-medium text-center">
                  We do not share, sell, or rent your personal information or audit data to third parties. Period.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">4. Data Security</h3>
              <p className="text-neutral-700 leading-relaxed mb-4">
                Your data security is our top priority:
              </p>
              <ul className="space-y-2">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">All data is encrypted in transit and at rest</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">API keys use cryptographically secure generation</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Regular security audits and monitoring</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">SOC 2 and ISO27001 compliance frameworks</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">5. Data Retention</h3>
              <p className="text-neutral-700 leading-relaxed">
                We retain your audit logs for as long as your account is active and for a reasonable period thereafter 
                for backup and recovery purposes. You can request deletion of your data at any time by contacting us at{" "}
                <a href="mailto:support@trasor.io" className="text-green-600 hover:text-green-800 underline">
                  support@trasor.io
                </a>.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">6. Your Rights</h3>
              <p className="text-neutral-700 leading-relaxed mb-4">
                You have the right to:
              </p>
              <ul className="space-y-2">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Access, update, or delete your personal information</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Export your audit log data in standard formats</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">Withdraw consent and delete your account</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">7. Contact Us</h3>
              <p className="text-neutral-700 leading-relaxed">
                If you have any questions about this Privacy Policy or our data practices, please contact us at{" "}
                <a href="mailto:support@trasor.io" className="text-green-600 hover:text-green-800 underline">
                  support@trasor.io
                </a>.
              </p>
            </div>

            <div className="border-t border-neutral-200 pt-6">
              <p className="text-sm text-neutral-500">
                This Privacy Policy may be updated periodically. We will notify you of any material changes via email or through our platform.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
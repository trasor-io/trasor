import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollText, Scale, Shield, AlertTriangle } from "lucide-react";

export default function Terms() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-neutral-900">Terms of Service</h1>
          <p className="text-lg text-neutral-600">
            By using Trasor.io, you agree to these terms.
          </p>
          <p className="text-sm text-neutral-500">Last updated: 15/07/25</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-primary" />
                1. The Service
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-neutral-700">
                Trasor.io provides audit infrastructure tools, APIs, and dashboards for logging, tracking, and verifying actions.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                2. Your Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-neutral-700">
                <li>• Use the service legally</li>
                <li>• Don't misuse our API (e.g., spam, illegal data)</li>
                <li>• Keep your API key secure</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-primary" />
                3. Limitations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-neutral-700">
                <li>• We provide Trasor.io "as is" without warranties</li>
                <li>• We limit our liability to the amount you paid in the past 12 months (or £0 if free)</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-primary" />
                4. Termination
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-neutral-700">
                We may suspend or terminate your account if you breach these terms.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-primary" />
                5. Governing Law
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-neutral-700">
                These terms are governed by English law. Disputes will be resolved in English courts.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-primary" />
                6. Changes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-neutral-700">
                We may update these terms — we'll notify you if they're material.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-neutral-50 rounded-lg p-6 text-center">
          <p className="text-neutral-600">
            Have questions about these terms? Contact us at{" "}
            <a href="mailto:legal@trasor.io" className="text-primary hover:underline">support@trasor.io</a>
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
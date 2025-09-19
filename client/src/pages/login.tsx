import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, ArrowLeft, CheckCircle, Lock, Activity, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import BackToTop from "@/components/BackToTop";
import aiAntivirusImage from "@assets/generated_images/AI_security_dashboard_background_86428ece.png";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { loginMutation } = useAuth();

  // Get plan from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const plan = urlParams.get('plan');
    setSelectedPlan(plan);
  }, []);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    loginMutation.mutate(data, {
      onSuccess: async (data) => {
        console.log("Login successful:", data);
        
        // If user came from pricing page with a plan, redirect to checkout
        if (selectedPlan && selectedPlan !== 'free') {
          try {
            const response = await apiRequest("POST", "/api/v1/billing/create-checkout-session", 
              { plan: selectedPlan }
            );
            
            const checkoutData = await response.json();
            
            if (checkoutData.url) {
              // Redirect to Stripe checkout
              window.location.href = checkoutData.url;
              return;
            }
          } catch (error) {
            console.error("Checkout error after login:", error);
            // Fall back to dashboard if checkout fails
          }
        }
        
        // Default redirect to dashboard
        setLocation("/dashboard");
      },
      onError: (error: Error) => {
        setError(error.message);
      },
    });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - AI Antivirus Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{ backgroundImage: `url(${aiAntivirusImage})` }}
        ></div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <div className="max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="h-8 w-8 text-green-400" />
              <span className="text-2xl font-bold">Trasor.io</span>
            </div>
            <h1 className="text-4xl font-bold mb-4">
              The World's First
              <span className="text-green-400 block">AI Antivirus Engine</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8">
              Advanced threat detection and governance for your AI workflows
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span>Real-time AI threat detection</span>
              </div>
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-green-400" />
                <span>Enterprise-grade security</span>
              </div>
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-green-400" />
                <span>Comprehensive audit trails</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
        <div className="w-full max-w-md">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-6 lg:hidden"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Trasor.io</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI Antivirus Platform</h2>
          </div>

          <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
            <CardHeader className="space-y-1 pb-6">
              <div className="hidden lg:flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Shield className="h-6 w-6 text-primary" />
                  <span className="font-semibold text-gray-600 dark:text-gray-300">Trasor.io</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setLocation("/")}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome back
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                {selectedPlan && selectedPlan !== 'free' 
                  ? `Sign in to continue with your ${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} plan`
                  : "Sign in to your AI security dashboard"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-300">Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="john@example.com" 
                            className="h-11 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-300">Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              type={showPassword ? "text" : "password"} 
                              placeholder="••••••••" 
                              className="h-11 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 pr-10"
                              {...field} 
                              data-testid="input-password"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() => setShowPassword(!showPassword)}
                              data-testid="button-toggle-password"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4 text-gray-500" />
                              ) : (
                                <Eye className="h-4 w-4 text-gray-500" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" 
                    disabled={loginMutation.isPending}
                    data-testid="button-login"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In to Dashboard"
                    )}
                  </Button>

                  <div className="text-center">
                    <Button
                      type="button"
                      variant="link"
                      className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 p-0 h-auto"
                      onClick={() => setLocation("/forgot-password")}
                      data-testid="link-forgot-password"
                    >
                      Forgot your password?
                    </Button>
                  </div>

                  <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                    Don't have an account?{" "}
                    <a 
                      href={`/register${selectedPlan ? `?plan=${selectedPlan}` : ''}`} 
                      className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium hover:underline"
                    >
                      Create one
                    </a>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
      <BackToTop />
    </div>
  );
}
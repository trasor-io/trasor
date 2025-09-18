import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, ArrowLeft, Mail, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BackToTop from "@/components/BackToTop";
import aiAntivirusImage from "@assets/generated_images/AI_antivirus_dashboard_interface_84e595b5.png";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [, setLocation] = useLocation();
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: ForgotPasswordFormData) => {
      const response = await apiRequest("POST", "/api/v1/auth/forgot-password", data);
      return await response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Reset instructions sent",
        description: "If an account with that email exists, you'll receive password reset instructions.",
      });
    },
    onError: () => {
      // Generic error message for security (prevent user enumeration)
      toast({
        title: "Instructions sent",
        description: "If an account with that email exists, you'll receive password reset instructions.",
      });
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPasswordMutation.mutate(data);
  };

  if (isSuccess) {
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
                Secure Password
                <span className="text-green-400 block">Reset Process</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                Your security is our priority. We've sent instructions to help you regain access.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Success Message */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
          <div className="w-full max-w-md">
            <Button 
              variant="ghost" 
              size="sm" 
              className="mb-6"
              onClick={() => setLocation("/login")}
              data-testid="button-back-to-login"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Sign In
            </Button>

            <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
              <CardHeader className="space-y-1 pb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Check your email
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  We've sent password reset instructions to your email address
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                  <Mail className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    If an account with that email exists, you'll receive reset instructions within a few minutes.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Didn't receive an email? Check your spam folder or try again.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsSuccess(false);
                      form.reset();
                    }}
                    data-testid="button-try-again"
                  >
                    Try different email
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <BackToTop />
      </div>
    );
  }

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
              Reset Your
              <span className="text-green-400 block">Password</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8">
              Enter your email address and we'll send you instructions to reset your password.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Forgot Password Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
        <div className="w-full max-w-md">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-6"
            onClick={() => setLocation("/login")}
            data-testid="button-back-to-login"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Sign In
          </Button>
          
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Trasor.io</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Reset Password</h2>
          </div>

          <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
            <CardHeader className="space-y-1 pb-6">
              <div className="hidden lg:flex items-center gap-2 mb-2">
                <Shield className="h-6 w-6 text-primary" />
                <span className="font-semibold text-gray-600 dark:text-gray-300">Trasor.io</span>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                Reset your password
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Enter your email address and we'll send you reset instructions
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
                        <FormLabel className="text-gray-700 dark:text-gray-300">Email address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="john@example.com" 
                            className="h-11 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                            data-testid="input-forgot-password-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" 
                    disabled={forgotPasswordMutation.isPending}
                    data-testid="button-send-reset-instructions"
                  >
                    {forgotPasswordMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending instructions...
                      </>
                    ) : (
                      "Send reset instructions"
                    )}
                  </Button>

                  <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                    Remember your password?{" "}
                    <Button
                      type="button"
                      variant="link"
                      className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium p-0 h-auto"
                      onClick={() => setLocation("/login")}
                      data-testid="link-back-to-login"
                    >
                      Sign in
                    </Button>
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
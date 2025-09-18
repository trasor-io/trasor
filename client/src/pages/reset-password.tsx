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
import { Loader2, Shield, ArrowLeft, Lock, Eye, EyeOff, CheckCircle, AlertTriangle } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BackToTop from "@/components/BackToTop";
import aiAntivirusImage from "@assets/generated_images/AI_antivirus_dashboard_interface_84e595b5.png";

const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  // Extract token from URL
  const token = new URLSearchParams(window.location.search).get('token');

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Validate token on page load
  const {
    data: tokenValidation,
    error: tokenError,
    isLoading: isValidatingToken,
  } = useQuery({
    queryKey: ["/api/v1/auth/validate-reset-token", token],
    queryFn: async () => {
      if (!token) throw new Error("No token provided");
      const response = await apiRequest("GET", `/api/v1/auth/validate-reset-token?token=${encodeURIComponent(token)}`);
      return await response.json();
    },
    enabled: !!token,
    retry: false,
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: ResetPasswordFormData) => {
      if (!token) throw new Error("No token provided");
      const response = await apiRequest("POST", "/api/v1/auth/reset-password", {
        token,
        password: data.password,
      });
      return await response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Password reset successful",
        description: "Your password has been updated. You can now sign in with your new password.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Reset failed",
        description: error.message || "Failed to reset password. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    resetPasswordMutation.mutate(data);
  };

  // No token provided
  if (!token) {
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
                Invalid Reset
                <span className="text-red-400 block">Request</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                This password reset link is invalid or incomplete.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Error Message */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
          <div className="w-full max-w-md">
            <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
              <CardHeader className="space-y-1 pb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
                  <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Invalid reset link
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  This password reset link is invalid or incomplete
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    The reset link appears to be missing required information. Please request a new password reset.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => setLocation("/forgot-password")}
                    data-testid="button-request-new-reset"
                  >
                    Request new reset
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/login")}
                    data-testid="button-back-to-login"
                  >
                    Back to Sign In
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

  // Token validation loading
  if (isValidatingToken) {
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
                Validating
                <span className="text-green-400 block">Reset Token</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                Please wait while we validate your password reset request.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Loading */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
          <div className="w-full max-w-md">
            <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
              <CardContent className="pt-6 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600 dark:text-gray-400">Validating reset token...</p>
              </CardContent>
            </Card>
          </div>
        </div>
        <BackToTop />
      </div>
    );
  }

  // Token validation failed
  if (tokenError || !tokenValidation?.valid) {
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
                Expired Reset
                <span className="text-red-400 block">Link</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                This password reset link has expired or is no longer valid.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Error Message */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
          <div className="w-full max-w-md">
            <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
              <CardHeader className="space-y-1 pb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
                  <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Link expired
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  This password reset link has expired or is no longer valid
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Password reset links expire after 45 minutes for security reasons. Please request a new one.
                  </p>
                </div>
                
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => setLocation("/forgot-password")}
                    data-testid="button-request-new-reset"
                  >
                    Request new reset
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/login")}
                    data-testid="button-back-to-login"
                  >
                    Back to Sign In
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

  // Success state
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
                Password Reset
                <span className="text-green-400 block">Complete</span>
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                Your password has been successfully updated. You can now access your account.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Success Message */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900">
          <div className="w-full max-w-md">
            <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
              <CardHeader className="space-y-1 pb-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Password updated
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Your password has been successfully reset
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                  <Lock className="h-8 w-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your new password has been saved securely. You can now sign in to your account.
                  </p>
                </div>
                
                <Button
                  onClick={() => setLocation("/login")}
                  className="w-full"
                  data-testid="button-continue-to-login"
                >
                  Continue to Sign In
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        <BackToTop />
      </div>
    );
  }

  // Valid token - show reset form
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
              Create New
              <span className="text-green-400 block">Password</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8">
              Choose a strong password to keep your AI security dashboard secure.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Reset Password Form */}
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Password</h2>
          </div>

          <Card className="border-none shadow-xl bg-white dark:bg-gray-800">
            <CardHeader className="space-y-1 pb-6">
              <div className="hidden lg:flex items-center gap-2 mb-2">
                <Shield className="h-6 w-6 text-primary" />
                <span className="font-semibold text-gray-600 dark:text-gray-300">Trasor.io</span>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                Create new password
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Choose a strong password to secure your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-300">New password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              type={showPassword ? "text" : "password"} 
                              placeholder="••••••••" 
                              className="h-11 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 pr-10"
                              data-testid="input-new-password"
                              {...field}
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

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-300">Confirm new password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              type={showConfirmPassword ? "text" : "password"} 
                              placeholder="••••••••" 
                              className="h-11 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 pr-10"
                              data-testid="input-confirm-password"
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              data-testid="button-toggle-confirm-password"
                            >
                              {showConfirmPassword ? (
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

                  <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Password must be at least 8 characters long
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" 
                    disabled={resetPasswordMutation.isPending}
                    data-testid="button-reset-password"
                  >
                    {resetPasswordMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating password...
                      </>
                    ) : (
                      "Update password"
                    )}
                  </Button>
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
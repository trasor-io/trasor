import { useAuth } from "@/hooks/use-auth";
import { User, Mail, Key, Calendar, Shield, Clock, Badge as BadgeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";

export default function Profile() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="pl-12 md:pl-0">
              <h1 className="text-2xl font-semibold text-neutral-900">Profile</h1>
              <p className="text-sm text-neutral-600 mt-1">Loading your account information...</p>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-48 bg-gray-200 rounded-lg mb-6"></div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-200 rounded-lg"></div>
              <div className="h-32 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full">
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="pl-12 md:pl-0">
              <h1 className="text-2xl font-semibold text-neutral-900">Profile</h1>
              <p className="text-sm text-neutral-600 mt-1">Please sign in to view your profile</p>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-neutral-600 mb-4">You need to be signed in to view your profile information.</p>
              <Link href="/login">
                <Button>Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900">Profile</h1>
            <p className="text-sm text-neutral-600 mt-1">
              View and manage your account information
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Profile Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Account Overview
              </CardTitle>
              <CardDescription>Your basic account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {user.fullName || user.email}
                  </h3>
                  <p className="text-sm text-neutral-600">{user.email}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-neutral-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">Email Address</p>
                    <p className="text-sm text-neutral-600">{user.email}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Key className="w-5 h-5 text-neutral-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">API Key</p>
                    <p className="text-sm text-neutral-600 font-mono">
                      {user.apiKey ? `${user.apiKey.substring(0, 20)}...` : 'Not generated'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BadgeIcon className="w-5 h-5" />
                Account Status
              </CardTitle>
              <CardDescription>Current plan and account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Current Plan:</span>
                  <Badge className={
                    user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() 
                      ? "bg-purple-500 text-white hover:bg-purple-600" :
                    user.plan === 'free' ? "bg-gray-500 text-white hover:bg-gray-600" :
                    user.plan === 'starter' ? "bg-blue-500 text-white hover:bg-blue-600" :
                    user.plan === 'pro' ? "bg-green-500 text-white hover:bg-green-600" :
                    user.plan === 'scale' ? "bg-orange-500 text-white hover:bg-orange-600" :
                    "bg-indigo-500 text-white hover:bg-indigo-600"
                  }>
                    {user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() 
                      ? `Beta Tester - ${Math.max(0, Math.ceil((new Date(user.trialExpirationDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} days remaining` :
                     user.plan === 'free' ? 'Free' :
                     user.plan === 'starter' ? 'Starter' :
                     user.plan === 'pro' ? 'Pro' :
                     user.plan === 'scale' ? 'Scale' :
                     'Custom'}
                  </Badge>
                </div>
                <Link href="/pricing">
                  <Button variant="outline" size="sm">
                    {user.plan === 'free' || (user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date()) ? 'Upgrade Plan' : 'Change Plan'}
                  </Button>
                </Link>
              </div>

              {user.earlyTester && user.trialExpirationDate && new Date(user.trialExpirationDate) > new Date() && (
                <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-purple-900">Beta Tester Trial</p>
                    <p className="text-sm text-purple-600">
                      Your beta access expires on{' '}
                      <strong>
                        {new Date(user.trialExpirationDate).toLocaleDateString()}
                      </strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-neutral-500" />
                <div>
                  <p className="text-sm text-neutral-600">
                    Member since {new Date(user.createdAt || new Date()).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* API Access */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                API Access
              </CardTitle>
              <CardDescription>Manage your API credentials and access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-neutral-900">API Key Status</p>
                  <p className="text-sm text-neutral-600">
                    {user.apiKey ? 'Active and ready for use' : 'Not generated'}
                  </p>
                </div>
                <Link href="/settings">
                  <Button variant="outline" size="sm">
                    Manage API Key
                  </Button>
                </Link>
              </div>

              <div className="bg-muted rounded-lg p-4 border border-neutral-200">
                <h4 className="text-sm font-medium text-neutral-700 mb-2">Usage Limits by Plan</h4>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Free</p>
                    <p className="text-neutral-600">500 logs/month</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Pro</p>
                    <p className="text-neutral-600">20,000 logs/month</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-neutral-900">Scale</p>
                    <p className="text-neutral-600">100,000 logs/month</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
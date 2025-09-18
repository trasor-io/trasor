import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Mail, MessageSquare, Book, HelpCircle, Code, FileText } from "lucide-react";
import { Link } from "wouter";

export default function Support() {
  return (
    <TooltipProvider>
      <div className="w-full">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="pl-12 md:pl-0">
            <h1 className="text-2xl font-semibold text-neutral-900">Support</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Get help with Trasor.io
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Contact Support
              </CardTitle>
              <CardDescription>
                Send us a message and we'll get back to you within 24 hours
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Your name" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" placeholder="How can we help?" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea 
                    id="message" 
                    placeholder="Describe your issue or question..."
                    rows={5}
                  />
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button className="w-full bg-primary hover:bg-primary/90">
                      Send Message
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Send your support request directly to our team</p>
                  </TooltipContent>
                </Tooltip>
              </form>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Book className="w-5 h-5 text-primary" />
                  Documentation
                </CardTitle>
                <CardDescription>
                  Find answers in our comprehensive guides
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/quick-start" title="Trasor.io Quick Start Guide - Get started in minutes">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <HelpCircle className="w-4 h-4 mr-2" />
                          Quick Start Guide
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Get started with Trasor.io in just a few steps</p>
                      </TooltipContent>
                    </Tooltip>
                  </Link>
                  <Link href="/api-docs" title="Trasor.io API Documentation - Complete developer reference">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <Code className="w-4 h-4 mr-2" />
                          API Documentation
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Complete API reference and integration examples</p>
                      </TooltipContent>
                    </Tooltip>
                  </Link>
                  <Link href="/sdk" title="Trasor.io SDK Documentation - Integration guides for Python and Node.js">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <FileText className="w-4 h-4 mr-2" />
                          SDK Reference
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Python and Node.js SDK documentation with examples</p>
                      </TooltipContent>
                    </Tooltip>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary" />
                  Direct Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600 mb-4">
                  For immediate assistance or enterprise inquiries:
                </p>
                <a 
                  href="mailto:support@trasor.io" 
                  title="Email Trasor.io Support - Get help with your account and technical questions"
                  className="text-primary hover:underline font-medium"
                >
                  support@trasor.io
                </a>
                <p className="text-xs text-neutral-500 mt-2">
                  We typically respond within 24 hours. For urgent enterprise matters, include "URGENT" in your subject line.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      </div>
    </TooltipProvider>
  );
}
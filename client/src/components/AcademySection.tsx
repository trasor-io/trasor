import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  GraduationCap, 
  Clock, 
  Users, 
  Award,
  ArrowRight,
  BookOpen,
  Video,
  CheckCircle
} from "lucide-react";

export default function AcademySection() {
  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 to-primary/10" aria-labelledby="academy-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
            Coming Soon
          </Badge>
          <h2 id="academy-heading" className="text-3xl md:text-4xl font-bold text-neutral-900 mb-6">
            Trasor Academy
          </h2>
          <p className="text-xl text-neutral-600 max-w-3xl mx-auto mb-8">
            Master multi-agent system design with our comprehensive 
            <span className="font-semibold text-primary"> FREE 8-hour course</span>
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-neutral-600 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>8 Hours of Content</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>All Skill Levels</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Certificate Included</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>100% Free</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Course Preview */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-semibold text-neutral-900 mb-6">
                What You'll Learn
              </h3>
              <div className="space-y-4">
                {[
                  "Multi-agent architecture design patterns",
                  "Trust infrastructure and audit trails", 
                  "Agent coordination and communication",
                  "Production deployment strategies",
                  "Trasor SDK integration and best practices"
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-neutral-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-semibold text-neutral-900 mb-6">
                Course Format
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-primary" />
                  <span className="text-neutral-700">Video Lessons</span>
                </div>
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-primary" />
                  <span className="text-neutral-700">Hands-on Labs</span>
                </div>
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span className="text-neutral-700">Real Examples</span>
                </div>
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-primary" />
                  <span className="text-neutral-700">Certification</span>
                </div>
              </div>
            </div>
          </div>

          {/* Course Modules Card */}
          <Card className="border-primary/20 shadow-lg">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                  8 Comprehensive Modules
                </h3>
                <p className="text-neutral-600">
                  From basics to advanced multi-agent systems
                </p>
              </div>

              <div className="space-y-3 mb-8">
                {[
                  { title: "Introduction to Multi-Agent Systems", available: true, path: "/trasor-academy/module-1" },
                  { title: "Agent Communication Patterns", available: false },
                  { title: "Trust Infrastructure Design", available: false },
                  { title: "Implementing Audit Trails", available: false },
                  { title: "Agent Coordination Strategies", available: false },
                  { title: "Verification & Validation", available: false },
                  { title: "Production Best Practices", available: false },
                  { title: "Case Studies & Advanced Topics", available: false }
                ].map((module, index) => (
                  <div key={index} className={`flex items-center gap-3 p-2 rounded-lg ${
                    module.available ? 'hover:bg-primary/5 cursor-pointer' : 'hover:bg-neutral-50'
                  }`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${
                      module.available 
                        ? 'bg-primary text-white' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {index + 1}
                    </div>
                    {module.available ? (
                      <Link href={module.path || '#'} className="text-sm text-neutral-700 hover:text-primary font-medium">
                        {module.title}
                      </Link>
                    ) : (
                      <span className="text-sm text-neutral-700">{module.title}</span>
                    )}
                    {module.available && (
                      <Badge variant="secondary" className="ml-auto text-xs">Available</Badge>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Link href="/trasor-academy/module-1">
                  <Button className="w-full mb-4">
                    Start Learning - Module 1 Available
                  </Button>
                </Link>
                <p className="text-xs text-neutral-500">
                  More modules coming soon
                </p>
              </div>
            </CardContent>
          </Card>
        </div>


      </div>
    </section>
  );
}
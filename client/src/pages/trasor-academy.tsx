import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { 
  GraduationCap, 
  Clock, 
  Users, 
  Award,
  ArrowRight,
  BookOpen,
  Video,
  CheckCircle,
  Star,
  Target,
  Brain,
  Shield,
  Network,
  Zap,
  Globe
} from 'lucide-react';

const MODULES = [
  {
    id: 1,
    title: "Introduction to Multi-Agent Systems",
    description: "Learn the fundamentals of multi-agent systems and their applications",
    lessons: 5,
    level: "Beginner",
    available: true,
    path: "/trasor-academy/module-1",
    topics: [
      "What are Multi-Agent Systems?",
      "Why use Multi-Agent Systems?", 
      "System Architecture & Components",
      "Common Challenges & Solutions",
      "Interactive Demonstrations"
    ]
  },
  {
    id: 2,
    title: "Agent Communication Patterns",
    description: "Master the art of agent-to-agent communication and protocols",
    lessons: 6,
    level: "Beginner",
    available: false,
    topics: [
      "Message Passing Fundamentals",
      "Communication Protocols",
      "Synchronous vs Asynchronous",
      "Event-Driven Architecture",
      "Error Handling & Retries",
      "Protocol Security"
    ]
  },
  {
    id: 3,
    title: "Trust Infrastructure Design",
    description: "Build reliable and secure multi-agent systems",
    lessons: 7,
    level: "Intermediate",
    available: false,
    topics: [
      "Trust Models",
      "Authentication Mechanisms", 
      "Authorization Patterns",
      "Audit Trail Implementation",
      "Verification Systems",
      "Reputation Management",
      "Security Best Practices"
    ]
  },
  {
    id: 4,
    title: "Implementing Audit Trails",
    description: "Learn to implement comprehensive logging and verification",
    lessons: 6,
    level: "Intermediate",
    available: false,
    topics: [
      "Audit Log Design",
      "Blockchain-style Verification",
      "Data Integrity Checks",
      "Performance Optimization",
      "Compliance Requirements",
      "Trasor Integration"
    ]
  },
  {
    id: 5,
    title: "Agent Coordination Strategies",
    description: "Explore advanced coordination and orchestration patterns",
    lessons: 8,
    level: "Intermediate",
    available: false,
    topics: [
      "Coordination Algorithms",
      "Consensus Mechanisms",
      "Task Distribution",
      "Load Balancing",
      "Conflict Resolution",
      "Emergent Behavior",
      "Performance Monitoring",
      "Scalability Patterns"
    ]
  },
  {
    id: 6,
    title: "Verification & Validation",
    description: "Ensure your multi-agent systems work correctly",
    lessons: 6,
    level: "Advanced",
    available: false,
    topics: [
      "Testing Strategies",
      "Simulation Frameworks",
      "Property Verification",
      "Formal Methods",
      "Performance Testing",
      "Chaos Engineering"
    ]
  },
  {
    id: 7,
    title: "Production Best Practices",
    description: "Deploy and maintain multi-agent systems at scale",
    lessons: 8,
    level: "Advanced",
    available: false,
    topics: [
      "Deployment Patterns",
      "Monitoring & Observability",
      "Error Recovery",
      "Scaling Strategies",
      "Maintenance Procedures",
      "Documentation Standards",
      "Team Collaboration",
      "DevOps Integration"
    ]
  },
  {
    id: 8,
    title: "Case Studies & Advanced Topics",
    description: "Real-world examples and cutting-edge research",
    lessons: 7,
    level: "Advanced",
    available: false,
    topics: [
      "Industry Case Studies",
      "Performance Benchmarks",
      "Research Frontiers",
      "Emerging Technologies",
      "Future Trends",
      "Advanced Architectures",
      "Final Project"
    ]
  }
];

export default function TrasorAcademy() {
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  
  const filteredModules = selectedLevel === "all" 
    ? MODULES 
    : MODULES.filter(module => module.level.toLowerCase() === selectedLevel);

  const availableModules = MODULES.filter(m => m.available).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation Header */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/">
                <div className="flex items-center gap-2">
                  <Shield className="h-6 w-6 text-blue-600" />
                  <span className="text-xl font-bold text-gray-900">Trasor.io</span>
                </div>
              </Link>
              <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
                <Link href="/dashboard" className="hover:text-blue-600 transition-colors">Dashboard</Link>
                <Link href="/api-docs" className="hover:text-blue-600 transition-colors">API Docs</Link>
                <Link href="/sdk" className="hover:text-blue-600 transition-colors">SDK</Link>
                <Link href="/quick-start" className="hover:text-blue-600 transition-colors">Quick Start</Link>
                <span className="text-blue-600 font-medium">Academy</span>
                <Link href="/pricing" className="hover:text-blue-600 transition-colors">Pricing</Link>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="bg-primary/10 p-3 rounded-full">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              Trasor Academy
            </h1>
          </div>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Master multi-agent system design with our comprehensive 
            <span className="font-semibold text-primary"> FREE course series</span>.
            Learn from industry experts and build production-ready systems.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 mb-8">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>{MODULES.length} Modules</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>All Skill Levels</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Certification Available</span>
            </div>
          </div>

          {availableModules > 0 && (
            <div className="mb-8">
              <Badge className="bg-green-100 text-green-800 border-green-200 px-4 py-2">
                <CheckCircle className="w-4 h-4 mr-2" />
                {availableModules} Module{availableModules > 1 ? 's' : ''} Available Now
              </Badge>
            </div>
          )}
        </div>

        {/* Course Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 p-3 rounded-full w-fit mx-auto mb-4">
                <Video className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Interactive Content</h3>
              <p className="text-sm text-gray-600">
                Hands-on demos, simulations, and real-world examples
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 p-3 rounded-full w-fit mx-auto mb-4">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Practical Projects</h3>
              <p className="text-sm text-gray-600">
                Build real multi-agent systems you can use in production
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-purple-100 p-3 rounded-full w-fit mx-auto mb-4">
                <Award className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Industry Recognition</h3>
              <p className="text-sm text-gray-600">
                Earn certificates recognized by leading AI companies
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8">
          <Tabs value={selectedLevel} onValueChange={setSelectedLevel}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All Modules</TabsTrigger>
              <TabsTrigger value="beginner">Beginner</TabsTrigger>
              <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Course Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {filteredModules.map((module) => (
            <Card key={module.id} className={`${module.available ? 'ring-2 ring-primary/20' : 'opacity-75'}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        Module {module.id}
                      </Badge>
                      <Badge variant={
                        module.level === 'Beginner' ? 'secondary' :
                        module.level === 'Intermediate' ? 'default' : 'destructive'
                      } className="text-xs">
                        {module.level}
                      </Badge>
                      {module.available && (
                        <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                          Available
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{module.title}</CardTitle>
                    <CardDescription className="mt-2">{module.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{module.lessons} lessons</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <h5 className="font-medium text-sm">What you'll learn:</h5>
                  <ul className="space-y-1">
                    {module.topics.slice(0, 3).map((topic, index) => (
                      <li key={index} className="text-xs text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0"></div>
                        {topic}
                      </li>
                    ))}
                    {module.topics.length > 3 && (
                      <li className="text-xs text-gray-500">
                        + {module.topics.length - 3} more topics
                      </li>
                    )}
                  </ul>
                </div>

                {module.available ? (
                  <Link href={module.path || '#'}>
                    <Button className="w-full">
                      Start Module
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <Button disabled className="w-full cursor-not-allowed">
                    Coming Soon
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Learning Path */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5" />
              Recommended Learning Path
            </CardTitle>
            <CardDescription>
              Follow this path to build comprehensive expertise in multi-agent systems
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { phase: "Foundation", modules: ["Modules 1-2"], icon: Brain, color: "blue" },
                { phase: "Security", modules: ["Modules 3-4"], icon: Shield, color: "green" },
                { phase: "Advanced", modules: ["Modules 5-6"], icon: Zap, color: "purple" },
                { phase: "Production", modules: ["Modules 7-8"], icon: Globe, color: "orange" }
              ].map((phase, index) => (
                <div key={index} className="text-center">
                  <div className={`bg-${phase.color}-100 p-3 rounded-full w-fit mx-auto mb-3`}>
                    <phase.icon className={`h-6 w-6 text-${phase.color}-600`} />
                  </div>
                  <h4 className="font-semibold mb-1">{phase.phase}</h4>
                  <p className="text-sm text-gray-600">{phase.modules[0]}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-primary/10 max-w-3xl mx-auto">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              Ready to Start Learning?
            </h3>
            <p className="text-gray-600 mb-6">
              Join thousands of developers already mastering multi-agent systems. 
              Start with Module 1 and build your expertise step by step.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/trasor-academy/module-1">
                <Button size="lg">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Start Module 1
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg">
                  Create Free Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
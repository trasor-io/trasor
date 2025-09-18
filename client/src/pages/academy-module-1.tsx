import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  Pause,
  CheckCircle, 
  Clock, 
  Users, 
  Network, 
  Brain,
  Target,
  Shield,
  Zap,
  BookOpen,
  Lightbulb,
  MessageSquare,
  Activity,
  GitBranch,
  Globe,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';

interface LessonSection {
  id: string;
  title: string;
  content: React.ReactNode;
  completed: boolean;
}

interface InteractiveDemo {
  id: string;
  title: string;
  description: string;
  agents: string[];
  scenario: string;
}

interface AgentState {
  id: string;
  name: string;
  status: 'idle' | 'working' | 'waiting' | 'complete' | 'error';
  position: { x: number; y: number };
  message?: string;
  progress?: number;
}

interface DemoMessage {
  id: string;
  from: string;
  to: string;
  content: string;
  timestamp: number;
  type: 'request' | 'response' | 'data' | 'error';
}

const INTERACTIVE_DEMOS: InteractiveDemo[] = [
  {
    id: 'simple-coordination',
    title: 'Simple Agent Coordination',
    description: 'Watch two agents coordinate to complete a task',
    agents: ['DataCollector', 'DataProcessor'],
    scenario: 'data-processing'
  },
  {
    id: 'multi-agent-negotiation',
    title: 'Multi-Agent Negotiation',
    description: 'See how agents negotiate resource allocation',
    agents: ['ResourceManager', 'TaskScheduler', 'QualityController'],
    scenario: 'resource-allocation'
  },
  {
    id: 'emergent-behavior',
    title: 'Emergent Behavior Example',
    description: 'Observe complex behaviors emerging from simple rules',
    agents: ['Navigator', 'PathFinder', 'ObstacleDetector', 'GoalSeeker'],
    scenario: 'pathfinding'
  }
];

export default function AcademyModule1() {
  const [currentSection, setCurrentSection] = useState(0);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string>('simple-coordination');
  const [demoStep, setDemoStep] = useState(0);
  const [agents, setAgents] = useState<AgentState[]>([]);
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const sections: LessonSection[] = [
    {
      id: 'introduction',
      title: 'What Are Multi-Agent Systems?',
      completed: false,
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-600" />
              Definition & Core Concepts
            </h3>
            <p className="text-gray-700 mb-4">
              A Multi-Agent System (MAS) is a network of autonomous software agents that collaborate — 
              or sometimes compete — to solve complex problems. Each agent is like a specialist worker 
              with its own skills, perception, and decision-making ability. While a single agent can 
              perform tasks, MAS unlocks emergent power by combining many agents into a coordinated system.
            </p>
            <div className="bg-blue-100 rounded-lg p-4 mb-4">
              <p className="text-blue-900 font-medium mb-2">💡 Think of it this way:</p>
              <p className="text-blue-800 text-sm">
                A MAS is like a digital ecosystem. Agents don't just work independently — they adapt, 
                negotiate, and cooperate in real time, often achieving results no single agent could handle alone.
              </p>
            </div>
            <p className="text-gray-700 mb-4">
              Traditional AI works well for single, well-defined problems. MAS is designed for dynamic, 
              uncertain, distributed environments (e.g., global supply chains, climate modelling, 
              multi-robot exploration). They mimic real-world human/biological systems (teams, economies, ant colonies).
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-white rounded-lg p-4 border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Agent Characteristics
                </h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• <strong>Autonomous decision-making:</strong> Agents can act without constant supervision</li>
                  <li>• <strong>Goal-oriented behavior:</strong> Each agent pursues objectives intelligently</li>
                  <li>• <strong>Environmental awareness:</strong> Agents sense and adapt to their environment</li>
                  <li>• <strong>Communication capabilities:</strong> Agents exchange information to coordinate</li>
                </ul>
              </div>
              
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                  <Network className="h-4 w-4" />
                  System Properties
                </h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• <strong>Distributed problem solving:</strong> Amazon warehouse robots distribute finding and transporting items</li>
                  <li>• <strong>Emergent behaviors:</strong> Ant colony algorithms routing internet traffic</li>
                  <li>• <strong>Fault tolerance:</strong> Peer-to-peer networks work if some peers go offline</li>
                  <li>• <strong>Scalable architecture:</strong> Cloud services adding servers on demand</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Examples Section */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 border border-yellow-200">
              <h4 className="font-semibold text-yellow-900 mb-4 flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Real-World Examples
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 border border-yellow-300">
                  <h5 className="font-medium text-gray-900 mb-2">🚚 Delivery Drone</h5>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Autonomous decision-making:</strong> Deciding the safest route when streets are blocked
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-yellow-300">
                  <h5 className="font-medium text-gray-900 mb-2">📈 Trading Bot</h5>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Goal-oriented behavior:</strong> Maximizing profit while balancing risk
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-yellow-300">
                  <h5 className="font-medium text-gray-900 mb-2">🌡️ Smart Thermostat</h5>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Environmental awareness:</strong> Adjusting to room temperature changes
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-yellow-300">
                  <h5 className="font-medium text-gray-900 mb-2">🚗 Self-driving Cars</h5>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Communication:</strong> Signaling position at intersections
                  </p>
                </div>
              </div>
            </div>

            {/* Analogies Section */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h4 className="font-semibold text-blue-900 mb-4">Real-World Analogies</h4>
              
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-blue-300">
                  <h5 className="font-medium text-gray-900 mb-2">🍽️ Restaurant Kitchen (Collaboration)</h5>
                  <p className="text-sm text-gray-700">
                    Head chef coordinates, sous chefs manage stations, servers deliver food, dishwashers clean. 
                    Each works autonomously but together serve meals.
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-blue-300">
                  <h5 className="font-medium text-gray-900 mb-2">⚽ Sports Team (Cooperation)</h5>
                  <p className="text-sm text-gray-700">
                    Players specialize (defense, striker, goalkeeper) but must pass and coordinate to win.
                  </p>
                </div>
                
                <div className="bg-white rounded-lg p-4 border border-blue-300">
                  <h5 className="font-medium text-gray-900 mb-2">🏙️ City Ecosystem (Scale & Emergence)</h5>
                  <p className="text-sm text-gray-700">
                    Shops, transport, utilities, emergency services all operate independently but together create a functioning city.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'benefits',
      title: 'Why Use Multi-Agent Systems?',
      completed: false,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <TrendingUp className="h-5 w-5" />
                  Business Benefits
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Increased Efficiency</p>
                    <p className="text-sm text-gray-600">Parallel processing and specialization</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Better Scalability</p>
                    <p className="text-sm text-gray-600">Add agents as demand grows</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Improved Resilience</p>
                    <p className="text-sm text-gray-600">System continues if one agent fails</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Target className="h-5 w-5" />
                  Technical Advantages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Modular Design</p>
                    <p className="text-sm text-gray-600">Easy to maintain and update</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Distributed Intelligence</p>
                    <p className="text-sm text-gray-600">No single point of failure</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium">Adaptive Behavior</p>
                    <p className="text-sm text-gray-600">System learns and evolves</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Industry Applications
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  industry: 'Healthcare',
                  example: 'Diagnostic Collaboration',
                  description: 'Agents representing doctors, specialists, and lab systems collaborate to produce faster, more accurate diagnoses'
                },
                {
                  industry: 'Smart Grids',
                  example: 'Energy Management',
                  description: 'Energy supply and demand balanced by agents representing power plants, batteries, and households'
                },
                {
                  industry: 'Financial Trading',
                  example: 'Market Dynamics',
                  description: 'Competing agents create complex market behaviors, sometimes leading to flash crashes'
                }
              ].map((app, index) => (
                <div key={index} className="bg-white rounded p-4 border">
                  <h5 className="font-medium text-gray-900">{app.industry}</h5>
                  <p className="text-sm font-medium text-blue-600 mt-1">{app.example}</p>
                  <p className="text-xs text-gray-600 mt-2">{app.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'architecture',
      title: 'System Architecture & Components',
      completed: false,
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <GitBranch className="h-6 w-6 text-purple-600" />
              Core Architecture Patterns
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <h4 className="font-semibold text-purple-900 mb-3">Hierarchical Structure</h4>
                  <div className="space-y-2">
                    <div className="bg-purple-100 rounded p-2 text-center text-sm">
                      Coordinator Agent
                    </div>
                    <div className="flex gap-2">
                      <div className="bg-purple-200 rounded p-2 text-center text-xs flex-1">
                        Manager A
                      </div>
                      <div className="bg-purple-200 rounded p-2 text-center text-xs flex-1">
                        Manager B
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <div className="bg-purple-300 rounded p-1 text-center text-xs flex-1">Worker</div>
                      <div className="bg-purple-300 rounded p-1 text-center text-xs flex-1">Worker</div>
                      <div className="bg-purple-300 rounded p-1 text-center text-xs flex-1">Worker</div>
                      <div className="bg-purple-300 rounded p-1 text-center text-xs flex-1">Worker</div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Clear command structure with delegation and coordination
                  </p>
                </div>

                <div className="bg-white rounded-lg p-4 border border-pink-200">
                  <h4 className="font-semibold text-pink-900 mb-3">Peer-to-Peer Network</h4>
                  <div className="relative">
                    <div className="grid grid-cols-3 gap-4">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-pink-200 rounded-full p-2 text-center text-xs">
                          Agent {i + 1}
                        </div>
                      ))}
                    </div>
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: -1 }}>
                      <line x1="25%" y1="25%" x2="75%" y2="25%" stroke="#ec4899" strokeWidth="1" opacity="0.3" />
                      <line x1="25%" y1="25%" x2="25%" y2="75%" stroke="#ec4899" strokeWidth="1" opacity="0.3" />
                      <line x1="75%" y1="25%" x2="75%" y2="75%" stroke="#ec4899" strokeWidth="1" opacity="0.3" />
                      <line x1="25%" y1="75%" x2="75%" y2="75%" stroke="#ec4899" strokeWidth="1" opacity="0.3" />
                    </svg>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Equal agents communicate directly without central control
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Communication Layer
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      Message passing protocols
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Event-driven interactions
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      Shared memory spaces
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      API-based interfaces
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Trust & Security
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      Authentication mechanisms
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      Authorization controls
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      Audit trail logging
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                      Reputation systems
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'challenges',
      title: 'Common Challenges & Solutions',
      completed: false,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                challenge: 'Coordination Complexity',
                icon: AlertTriangle,
                color: 'red',
                description: 'Agents may conflict or duplicate efforts',
                solutions: [
                  'Implement clear protocols',
                  'Use coordination algorithms',
                  'Design conflict resolution mechanisms'
                ]
              },
              {
                challenge: 'Communication Overhead',
                icon: MessageSquare,
                color: 'yellow',
                description: 'Too much communication can slow the system',
                solutions: [
                  'Optimize message frequency',
                  'Use efficient protocols',
                  'Implement selective broadcasting'
                ]
              },
              {
                challenge: 'Trust and Security',
                icon: Shield,
                color: 'blue',
                description: 'Ensuring agents behave correctly and securely',
                solutions: [
                  'Implement strong authentication',
                  'Use audit logging (like Trasor!)',
                  'Design reputation mechanisms'
                ]
              },
              {
                challenge: 'Emergent Behavior',
                icon: Zap,
                color: 'purple',
                description: 'Unpredictable system-level behaviors',
                solutions: [
                  'Thorough testing and simulation',
                  'Monitoring and analytics',
                  'Graceful degradation strategies'
                ]
              }
            ].map((item, index) => (
              <Card key={index} className={`border-${item.color}-200`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 text-${item.color}-700`}>
                    <item.icon className="h-5 w-5" />
                    {item.challenge}
                  </CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <h5 className="font-medium text-gray-900 mb-2">Solutions:</h5>
                  <ul className="space-y-1">
                    {item.solutions.map((solution, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        {solution}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h4 className="font-semibold text-green-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5" />
              Best Practices for Success
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Start simple and iterate
                </li>
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Design clear agent responsibilities
                </li>
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Implement comprehensive logging
                </li>
              </ul>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Plan for failure scenarios
                </li>
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Monitor system performance
                </li>
                <li className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  Establish security protocols
                </li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'interactive',
      title: 'Interactive Demonstrations',
      completed: false,
      content: (
        <div className="space-y-6">
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="h-6 w-6 text-blue-600" />
              See Multi-Agent Systems in Action
            </h3>
            <p className="text-gray-700 mb-6">
              Experience how different agents coordinate and communicate to solve complex problems. 
              These interactive demos show real patterns you'll encounter in production systems.
            </p>

            <Tabs value={selectedDemo} onValueChange={setSelectedDemo}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="simple-coordination">Simple Coordination</TabsTrigger>
                <TabsTrigger value="multi-agent-negotiation">Negotiation</TabsTrigger>
                <TabsTrigger value="emergent-behavior">Emergent Behavior</TabsTrigger>
              </TabsList>

              {INTERACTIVE_DEMOS.map((demo) => (
                <TabsContent key={demo.id} value={demo.id} className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>{demo.title}</CardTitle>
                      <CardDescription>{demo.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                          <Users className="h-4 w-4" />
                          <span>Agents involved: {demo.agents.join(', ')}</span>
                        </div>

                        {/* Interactive Demo Canvas */}
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 min-h-[400px] border-2 border-blue-200">
                          {/* Demo Controls */}
                          <div className="flex items-center justify-between mb-6">
                            <h4 className="font-semibold text-gray-900">Live Demo: {demo.title}</h4>
                            <div className="flex items-center gap-2">
                              <Button 
                                onClick={() => {
                                  if (!isPlaying) {
                                    initializeDemo(selectedDemo);
                                    setIsPlaying(true);
                                    setDemoStep(0);
                                    
                                    let currentStep = 0;
                                    intervalRef.current = setInterval(() => {
                                      if (selectedDemo === 'simple-coordination') {
                                        runSimpleCoordinationDemo(currentStep);
                                      } else if (selectedDemo === 'multi-agent-negotiation') {
                                        runNegotiationDemo(currentStep);
                                      } else if (selectedDemo === 'emergent-behavior') {
                                        runEmergentBehaviorDemo(currentStep);
                                      }
                                      currentStep++;
                                      setDemoStep(currentStep);
                                    }, 1500);
                                  }
                                }}
                                disabled={isPlaying}
                                size="sm"
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Start
                              </Button>
                              <Button 
                                onClick={() => {
                                  setIsPlaying(false);
                                  if (intervalRef.current) {
                                    clearInterval(intervalRef.current);
                                    intervalRef.current = null;
                                  }
                                }}
                                disabled={!isPlaying}
                                variant="outline"
                                size="sm"
                              >
                                <Pause className="h-4 w-4 mr-2" />
                                Stop
                              </Button>
                              <Button 
                                onClick={() => {
                                  setIsPlaying(false);
                                  if (intervalRef.current) {
                                    clearInterval(intervalRef.current);
                                    intervalRef.current = null;
                                  }
                                  initializeDemo(selectedDemo);
                                }}
                                variant="outline"
                                size="sm"
                              >
                                Reset
                              </Button>
                            </div>
                          </div>

                          {/* Agent Visualization */}
                          <div className="relative bg-white rounded-lg p-4 mb-4 min-h-[200px] border">
                            <div className="absolute inset-0 p-4">
                              {agents.map((agent) => (
                                <div
                                  key={agent.id}
                                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                                    agent.status === 'working' ? 'animate-pulse' : ''
                                  }`}
                                  style={{
                                    left: `${agent.position.x}%`,
                                    top: `${agent.position.y}%`
                                  }}
                                >
                                  <div className={`p-3 rounded-lg border-2 min-w-[120px] text-center ${
                                    agent.status === 'idle' ? 'bg-gray-100 border-gray-300' :
                                    agent.status === 'working' ? 'bg-blue-100 border-blue-400' :
                                    agent.status === 'waiting' ? 'bg-yellow-100 border-yellow-400' :
                                    agent.status === 'complete' ? 'bg-green-100 border-green-400' :
                                    'bg-red-100 border-red-400'
                                  }`}>
                                    <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${
                                      agent.status === 'idle' ? 'bg-gray-400' :
                                      agent.status === 'working' ? 'bg-blue-500' :
                                      agent.status === 'waiting' ? 'bg-yellow-500' :
                                      agent.status === 'complete' ? 'bg-green-500' :
                                      'bg-red-500'
                                    }`}></div>
                                    <div className="font-semibold text-xs">{agent.name}</div>
                                    {agent.message && (
                                      <div className="text-xs text-gray-600 mt-1">{agent.message}</div>
                                    )}
                                    {agent.progress !== undefined && (
                                      <div className="mt-2">
                                        <Progress value={agent.progress} className="h-1" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Message Log */}
                          <div className="bg-gray-900 text-green-400 rounded-lg p-4 max-h-[150px] overflow-y-auto font-mono text-xs">
                            <div className="text-green-300 mb-2">Agent Communication Log:</div>
                            {messages.length === 0 ? (
                              <div className="text-gray-500">Waiting for demo to start...</div>
                            ) : (
                              messages.slice(-6).map((msg) => (
                                <div key={msg.id} className="mb-1">
                                  <span className={`font-semibold ${
                                    msg.type === 'request' ? 'text-blue-400' :
                                    msg.type === 'response' ? 'text-green-400' :
                                    msg.type === 'data' ? 'text-purple-400' :
                                    'text-red-400'
                                  }`}>
                                    [{msg.from} → {msg.to}]
                                  </span>
                                  <span className="text-gray-300"> {msg.content}</span>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Demo Status */}
                          <div className="mt-4 text-center">
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                              isPlaying ? 'bg-green-100 text-green-800' :
                              demoStep > 0 ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              <div className={`w-2 h-2 rounded-full ${
                                isPlaying ? 'bg-green-500 animate-pulse' :
                                demoStep > 0 ? 'bg-blue-500' :
                                'bg-gray-400'
                              }`}></div>
                              {isPlaying ? 'Demo Running' : demoStep > 0 ? 'Demo Complete' : 'Ready to Start'}
                            </div>
                          </div>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                          <h5 className="font-medium text-yellow-900 mb-2">Key Learning Points:</h5>
                          <ul className="text-sm text-yellow-800 space-y-1">
                            {demo.id === 'simple-coordination' && (
                              <>
                                <li>• Observe sequential task execution</li>
                                <li>• See how agents pass data between each other</li>
                                <li>• Notice error handling and retry mechanisms</li>
                              </>
                            )}
                            {demo.id === 'multi-agent-negotiation' && (
                              <>
                                <li>• Watch agents propose and counter-propose</li>
                                <li>• See conflict resolution in action</li>
                                <li>• Observe consensus-building processes</li>
                              </>
                            )}
                            {demo.id === 'emergent-behavior' && (
                              <>
                                <li>• Notice complex behavior from simple rules</li>
                                <li>• Observe adaptive system responses</li>
                                <li>• See how local decisions affect global outcomes</li>
                              </>
                            )}
                          </ul>
                        </div>

                        {/* Quiz Section */}
                        <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                          <h5 className="font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                            <Brain className="h-5 w-5" />
                            Quick Knowledge Check
                          </h5>
                          
                          <div className="space-y-6">
                            <div className="bg-white rounded-lg p-4">
                              <p className="font-medium text-gray-900 mb-3">
                                <strong>Q1.</strong> Which of these is NOT a property of multi-agent systems?
                              </p>
                              <div className="space-y-2 text-sm">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio" name="q1" value="a" className="text-indigo-600" />
                                  a) Distributed problem solving
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio" name="q1" value="b" className="text-indigo-600" />
                                  b) Fault tolerance
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio" name="q1" value="c" className="text-indigo-600" />
                                  c) Centralised decision-making ✓
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio" name="q1" value="d" className="text-indigo-600" />
                                  d) Emergent behaviours
                                </label>
                              </div>
                            </div>

                            <div className="bg-white rounded-lg p-4">
                              <p className="font-medium text-gray-900 mb-3">
                                <strong>Q2.</strong> Give one real-world scenario where MAS would outperform a single agent:
                              </p>
                              <textarea 
                                className="w-full p-3 border border-gray-300 rounded-md text-sm" 
                                rows={3}
                                placeholder="Example: Managing a smart city's traffic systems where multiple agents coordinate traffic lights, monitor congestion, and respond to emergencies simultaneously..."
                              ></textarea>
                            </div>

                            <div className="bg-white rounded-lg p-4">
                              <p className="font-medium text-gray-900 mb-3">
                                <strong>Q3.</strong> What does "environmental awareness" mean in the context of MAS?
                              </p>
                              <div className="text-sm text-gray-600">
                                <p className="mb-2">
                                  Environmental awareness refers to an agent's ability to <strong>sense and adapt to its environment</strong>. 
                                  This includes:
                                </p>
                                <ul className="list-disc pl-6 space-y-1">
                                  <li>Collecting data from sensors and external sources</li>
                                  <li>Monitoring changes in system conditions</li>
                                  <li>Adapting behavior based on environmental feedback</li>
                                  <li>Understanding context and making informed decisions</li>
                                </ul>
                                <p className="mt-3 text-indigo-700">
                                  <strong>Example:</strong> A smart thermostat that adjusts temperature based on room occupancy, 
                                  weather conditions, and time of day.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Summary & Next Steps */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Module 1 Summary
            </h4>
            <p className="text-gray-700 mb-4">
              Multi-Agent Systems are more than collections of software programs. They're dynamic, 
              distributed ecosystems where agents:
            </p>
            <ul className="space-y-2 text-sm text-gray-600 mb-6">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Act autonomously with independent decision-making
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                Share goals but adapt independently to changing conditions
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                Create robust, scalable, and sometimes surprising outcomes
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                Communicate and coordinate to solve complex problems
              </li>
            </ul>
            
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <p className="text-blue-800 font-medium mb-2">👉 Coming Next: Module 2</p>
              <p className="text-sm text-blue-700">
                We'll explore <strong>Agent Communication Patterns</strong> - the benefits, efficiencies, 
                and competitive advantages that MAS unlock, and why companies, researchers, and governments 
                are investing heavily in these technologies.
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const completionPercentage = (completedSections.size / sections.length) * 100;

  const markSectionComplete = (index: number) => {
    setCompletedSections(prev => new Set([...Array.from(prev), index]));
  };

  const navigateToSection = (index: number) => {
    if (index >= 0 && index < sections.length) {
      setCurrentSection(index);
    }
  };

  // Demo simulation functions
  const initializeDemo = (demoId: string) => {
    const demos = {
      'simple-coordination': [
        { id: 'collector', name: 'DataCollector', status: 'idle' as const, position: { x: 20, y: 50 } },
        { id: 'processor', name: 'DataProcessor', status: 'idle' as const, position: { x: 80, y: 50 } }
      ],
      'multi-agent-negotiation': [
        { id: 'manager', name: 'ResourceManager', status: 'idle' as const, position: { x: 50, y: 20 } },
        { id: 'scheduler', name: 'TaskScheduler', status: 'idle' as const, position: { x: 20, y: 70 } },
        { id: 'controller', name: 'QualityController', status: 'idle' as const, position: { x: 80, y: 70 } }
      ],
      'emergent-behavior': [
        { id: 'navigator', name: 'Navigator', status: 'idle' as const, position: { x: 25, y: 25 } },
        { id: 'pathfinder', name: 'PathFinder', status: 'idle' as const, position: { x: 75, y: 25 } },
        { id: 'detector', name: 'ObstacleDetector', status: 'idle' as const, position: { x: 25, y: 75 } },
        { id: 'seeker', name: 'GoalSeeker', status: 'idle' as const, position: { x: 75, y: 75 } }
      ]
    };
    
    setAgents(demos[demoId as keyof typeof demos] || []);
    setMessages([]);
    setDemoStep(0);
  };

  const addMessage = (from: string, to: string, content: string, type: DemoMessage['type'] = 'request') => {
    const newMessage: DemoMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      from,
      to,
      content,
      timestamp: Date.now(),
      type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const updateAgentStatus = (agentId: string, status: AgentState['status'], message?: string, progress?: number) => {
    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { ...agent, status, message, progress }
        : agent
    ));
  };

  const runSimpleCoordinationDemo = async (step: number) => {
    switch (step) {
      case 0:
        updateAgentStatus('collector', 'working', 'Collecting data...', 0);
        addMessage('System', 'DataCollector', 'Start data collection', 'request');
        break;
      case 1:
        updateAgentStatus('collector', 'working', 'Processing data...', 50);
        break;
      case 2:
        updateAgentStatus('collector', 'complete', 'Data collected');
        addMessage('DataCollector', 'DataProcessor', 'Data package ready: 1,247 records', 'data');
        updateAgentStatus('processor', 'working', 'Receiving data...', 0);
        break;
      case 3:
        updateAgentStatus('processor', 'working', 'Processing data...', 30);
        break;
      case 4:
        updateAgentStatus('processor', 'working', 'Applying filters...', 60);
        break;
      case 5:
        updateAgentStatus('processor', 'working', 'Generating report...', 90);
        break;
      case 6:
        updateAgentStatus('processor', 'complete', 'Processing complete');
        addMessage('DataProcessor', 'System', 'Report generated: 1,247 → 891 valid records', 'response');
        break;
    }
  };

  const runNegotiationDemo = async (step: number) => {
    switch (step) {
      case 0:
        updateAgentStatus('scheduler', 'working', 'Requesting resources...');
        addMessage('TaskScheduler', 'ResourceManager', 'Request: 4 CPU cores, 8GB RAM for 2 hours', 'request');
        break;
      case 1:
        updateAgentStatus('manager', 'working', 'Checking availability...');
        break;
      case 2:
        addMessage('ResourceManager', 'TaskScheduler', 'Available: 2 CPU cores, 8GB RAM', 'response');
        updateAgentStatus('scheduler', 'working', 'Negotiating...');
        break;
      case 3:
        addMessage('TaskScheduler', 'ResourceManager', 'Counter-offer: 2 cores for 4 hours?', 'request');
        break;
      case 4:
        updateAgentStatus('controller', 'working', 'Evaluating quality impact...');
        addMessage('QualityController', 'ResourceManager', 'Quality analysis: 2 cores acceptable', 'data');
        break;
      case 5:
        addMessage('ResourceManager', 'TaskScheduler', 'Approved: 2 cores, 8GB RAM for 4 hours', 'response');
        updateAgentStatus('scheduler', 'complete', 'Resources allocated');
        updateAgentStatus('manager', 'complete', 'Allocation complete');
        updateAgentStatus('controller', 'complete', 'Quality maintained');
        break;
    }
  };

  const runEmergentBehaviorDemo = async (step: number) => {
    switch (step) {
      case 0:
        updateAgentStatus('navigator', 'working', 'Planning route...');
        addMessage('Navigator', 'PathFinder', 'Find path to coordinates (100, 100)', 'request');
        break;
      case 1:
        updateAgentStatus('pathfinder', 'working', 'Calculating path...');
        addMessage('PathFinder', 'ObstacleDetector', 'Check obstacles on route', 'request');
        break;
      case 2:
        updateAgentStatus('detector', 'working', 'Scanning area...');
        break;
      case 3:
        addMessage('ObstacleDetector', 'PathFinder', 'Obstacle detected at (50, 60)', 'data');
        updateAgentStatus('pathfinder', 'working', 'Recalculating...');
        break;
      case 4:
        addMessage('PathFinder', 'GoalSeeker', 'Alternative path needed', 'request');
        updateAgentStatus('seeker', 'working', 'Optimizing route...');
        break;
      case 5:
        addMessage('GoalSeeker', 'Navigator', 'Optimal path: via (30, 40) → (70, 80)', 'response');
        updateAgentStatus('navigator', 'complete', 'Route optimized');
        updateAgentStatus('pathfinder', 'complete', 'Path calculated');
        updateAgentStatus('detector', 'complete', 'Monitoring active');
        updateAgentStatus('seeker', 'complete', 'Goal achieved');
        break;
    }
  };



  useEffect(() => {
    initializeDemo(selectedDemo);
  }, [selectedDemo]);

  useEffect(() => {
    const maxSteps = selectedDemo === 'simple-coordination' ? 7 : selectedDemo === 'multi-agent-negotiation' ? 6 : 6;
    if (demoStep >= maxSteps && isPlaying) {
      setIsPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [demoStep, selectedDemo, isPlaying]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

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
                <Link href="/trasor-academy" className="text-blue-600 font-medium hover:text-blue-800 transition-colors">Academy</Link>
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
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/trasor-academy">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Academy
              </Button>
            </Link>
            <Badge variant="outline">Module 1</Badge>
          </div>
          
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Introduction to Multi-Agent Systems
            </h1>
            <p className="text-xl text-gray-600">
              Learn the fundamentals of multi-agent systems and their applications in modern AI workflows
            </p>
          </div>

          {/* Progress */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Course Progress</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>{completedSections.size}/{sections.length} completed</span>
                </div>
              </div>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Module Sections</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {sections.map((section, index) => (
                    <button
                      key={section.id}
                      onClick={() => navigateToSection(index)}
                      className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        currentSection === index ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          completedSections.has(index)
                            ? 'bg-green-100 text-green-600'
                            : currentSection === index
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {completedSections.has(index) ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{section.title}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{sections[currentSection].title}</CardTitle>
                  </div>
                  {!completedSections.has(currentSection) && (
                    <Button 
                      onClick={() => markSectionComplete(currentSection)}
                      variant="outline"
                      size="sm"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {sections[currentSection].content}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8">
              <Button
                variant="outline"
                onClick={() => navigateToSection(currentSection - 1)}
                disabled={currentSection === 0}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              <div className="text-sm text-gray-600">
                {currentSection + 1} of {sections.length}
              </div>

              <Button
                onClick={() => navigateToSection(currentSection + 1)}
                disabled={currentSection === sections.length - 1}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
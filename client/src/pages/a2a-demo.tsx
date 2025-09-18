import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Link } from 'wouter';
import { 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Network, 
  Shield, 
  Zap, 
  MessageSquare, 
  Activity,
  Users,
  Lock,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';

interface DemoMessage {
  id: string;
  timestamp: string;
  senderId: string;
  recipientId: string;
  action: string;
  status: 'pending' | 'delivered' | 'processed' | 'failed';
  payload: {
    type: string;
    description: string;
    data?: any;
  };
  latency?: number;
}

const DEMO_SCENARIOS = [
  {
    id: 'ecommerce',
    title: 'E-commerce AI Coordination',
    description: 'Customer service, inventory, and recommendation agents working together',
    agents: ['CustomerService', 'InventoryManager', 'RecommendationEngine', 'PaymentProcessor']
  },
  {
    id: 'healthcare',
    title: 'Healthcare AI Workflow',
    description: 'Patient intake, diagnosis assistance, and treatment planning coordination',
    agents: ['IntakeAgent', 'DiagnosisAssistant', 'TreatmentPlanner', 'AppointmentScheduler']
  },
  {
    id: 'finance',
    title: 'Financial AI Pipeline',
    description: 'Risk assessment, fraud detection, and compliance monitoring',
    agents: ['RiskAnalyzer', 'FraudDetector', 'ComplianceMonitor', 'ReportGenerator']
  }
];

const generateDemoMessages = (scenario: string): DemoMessage[] => {
  const scenarios = {
    ecommerce: [
      {
        id: 'msg_001',
        senderId: 'CustomerService',
        recipientId: 'InventoryManager',
        action: 'check_stock',
        payload: {
          type: 'inventory_inquiry',
          description: 'Customer asking about product availability',
          data: { productId: 'laptop_001', quantity: 2 }
        }
      },
      {
        id: 'msg_002',
        senderId: 'InventoryManager',
        recipientId: 'CustomerService',
        action: 'stock_response',
        payload: {
          type: 'inventory_status',
          description: 'Product availability confirmed',
          data: { available: true, quantity: 15, warehouse: 'West Coast' }
        }
      },
      {
        id: 'msg_003',
        senderId: 'CustomerService',
        recipientId: 'RecommendationEngine',
        action: 'suggest_alternatives',
        payload: {
          type: 'recommendation_request',
          description: 'Generate personalized product suggestions',
          data: { customerId: 'cust_12345', category: 'electronics', budget: 1500 }
        }
      },
      {
        id: 'msg_004',
        senderId: 'RecommendationEngine',
        recipientId: 'CustomerService',
        action: 'recommendations_ready',
        payload: {
          type: 'recommendation_response',
          description: 'Alternative products identified',
          data: { suggestions: ['laptop_002', 'laptop_003'], confidence: 0.89 }
        }
      },
      {
        id: 'msg_005',
        senderId: 'CustomerService',
        recipientId: 'PaymentProcessor',
        action: 'process_payment',
        payload: {
          type: 'payment_request',
          description: 'Customer proceeding with purchase',
          data: { amount: 1299.99, currency: 'USD', paymentMethod: 'card_ending_4567' }
        }
      }
    ],
    healthcare: [
      {
        id: 'msg_101',
        senderId: 'IntakeAgent',
        recipientId: 'DiagnosisAssistant',
        action: 'patient_assessment',
        payload: {
          type: 'symptom_analysis',
          description: 'New patient symptoms requiring analysis',
          data: { symptoms: ['fever', 'cough', 'fatigue'], duration: '3 days' }
        }
      },
      {
        id: 'msg_102',
        senderId: 'DiagnosisAssistant',
        recipientId: 'TreatmentPlanner',
        action: 'diagnosis_suggestion',
        payload: {
          type: 'preliminary_diagnosis',
          description: 'Initial assessment completed',
          data: { condition: 'Upper respiratory infection', confidence: 0.84, urgency: 'routine' }
        }
      },
      {
        id: 'msg_103',
        senderId: 'TreatmentPlanner',
        recipientId: 'AppointmentScheduler',
        action: 'schedule_followup',
        payload: {
          type: 'appointment_request',
          description: 'Schedule follow-up consultation',
          data: { patientId: 'pat_67890', specialty: 'internal_medicine', timeframe: '48_hours' }
        }
      }
    ],
    finance: [
      {
        id: 'msg_201',
        senderId: 'RiskAnalyzer',
        recipientId: 'FraudDetector',
        action: 'transaction_review',
        payload: {
          type: 'risk_assessment',
          description: 'High-value transaction requiring fraud check',
          data: { transactionId: 'txn_54321', amount: 50000, location: 'unusual', riskScore: 0.72 }
        }
      },
      {
        id: 'msg_202',
        senderId: 'FraudDetector',
        recipientId: 'ComplianceMonitor',
        action: 'fraud_cleared',
        payload: {
          type: 'fraud_analysis',
          description: 'Transaction cleared for processing',
          data: { fraudScore: 0.15, verificationMethod: 'biometric', approved: true }
        }
      },
      {
        id: 'msg_203',
        senderId: 'ComplianceMonitor',
        recipientId: 'ReportGenerator',
        action: 'compliance_logged',
        payload: {
          type: 'compliance_entry',
          description: 'Transaction logged for regulatory reporting',
          data: { regulation: 'AML', status: 'compliant', reportRequired: true }
        }
      }
    ]
  };

  const baseMessages = scenarios[scenario as keyof typeof scenarios] || scenarios.ecommerce;
  
  return baseMessages.map((msg, index) => ({
    ...msg,
    timestamp: new Date(Date.now() - (baseMessages.length - index) * 2000).toISOString(),
    status: 'processed' as const,
    latency: Math.floor(Math.random() * 200) + 50
  }));
};

export default function A2ADemo() {
  const [selectedScenario, setSelectedScenario] = useState('ecommerce');
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const demoMessages = generateDemoMessages(selectedScenario);
    setMessages(demoMessages);
    setCurrentMessageIndex(0);
    setProgress(0);
    setIsPlaying(false);
  }, [selectedScenario]);

  useEffect(() => {
    if (isPlaying && currentMessageIndex < messages.length) {
      const timer = setTimeout(() => {
        setCurrentMessageIndex(prev => prev + 1);
        setProgress(((currentMessageIndex + 1) / messages.length) * 100);
        
        if (currentMessageIndex + 1 >= messages.length) {
          setIsPlaying(false);
        }
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentMessageIndex, messages.length]);

  const handlePlay = () => {
    if (currentMessageIndex >= messages.length) {
      setCurrentMessageIndex(0);
      setProgress(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentMessageIndex(0);
    setProgress(0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'delivered': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processed': return 'bg-green-100 text-green-800 border-green-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const visibleMessages = messages.slice(0, currentMessageIndex + 1);
  const currentScenario = DEMO_SCENARIOS.find(s => s.id === selectedScenario)!;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center justify-center gap-3 mb-4">
            <Network className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-gray-900">A2A Protocol in Action</h1>
          </div>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Watch how AI agents communicate securely and efficiently in real-world scenarios. 
            Each message is authenticated, tracked, and logged for complete transparency.
          </p>
        </div>

        {/* Scenario Selection */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 text-center">Choose a Demo Scenario</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {DEMO_SCENARIOS.map((scenario) => (
              <Card
                key={scenario.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  selectedScenario === scenario.id 
                    ? 'ring-2 ring-primary bg-primary/5' 
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedScenario(scenario.id)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{scenario.title}</CardTitle>
                  <CardDescription className="text-sm">{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {scenario.agents.slice(0, 3).map((agent) => (
                      <Badge key={agent} variant="secondary" className="text-xs">
                        {agent}
                      </Badge>
                    ))}
                    {scenario.agents.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{scenario.agents.length - 3} more
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Demo Controls */}
        <div className="max-w-4xl mx-auto mb-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    {currentScenario.title} Demo
                  </CardTitle>
                  <CardDescription>
                    Watch AI agents coordinate through secure A2A messaging
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {!isPlaying ? (
                    <Button onClick={handlePlay} size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      {currentMessageIndex >= messages.length ? 'Replay' : 'Play'}
                    </Button>
                  ) : (
                    <Button onClick={handlePause} size="sm" variant="outline">
                      <Pause className="h-4 w-4 mr-2" />
                      Pause
                    </Button>
                  )}
                  <Button onClick={handleReset} size="sm" variant="outline">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress: {currentMessageIndex} / {messages.length} messages</span>
                    <span>{Math.round(progress)}% complete</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {currentScenario.agents.map((agent) => (
                    <div key={agent} className="text-center">
                      <div className="bg-gray-100 rounded-lg p-3 mb-2">
                        <Users className="h-6 w-6 mx-auto text-gray-600" />
                      </div>
                      <span className="text-sm font-medium">{agent}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Message Flow */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            Real-time A2A Message Flow
          </h3>
          
          <div className="space-y-4">
            {visibleMessages.map((message, index) => (
              <Card 
                key={message.id} 
                className={`transition-all duration-500 ${
                  index === currentMessageIndex ? 'ring-2 ring-primary shadow-lg' : ''
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {message.senderId} → {message.recipientId}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {message.latency && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {message.latency}ms
                        </Badge>
                      )}
                      <Badge className={getStatusColor(message.status)}>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {message.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/10 rounded-lg p-2">
                        <Zap className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 mb-1">
                          Action: {message.action}
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          {message.payload.description}
                        </div>
                        {message.payload.data && (
                          <div className="bg-white rounded p-3 border text-xs font-mono text-gray-700">
                            <pre>{JSON.stringify(message.payload.data, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {visibleMessages.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Network className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Start Demo</h3>
                <p className="text-gray-600 mb-4">
                  Click "Play" to watch AI agents communicate through the A2A Protocol
                </p>
                <Button onClick={handlePlay}>
                  <Play className="h-4 w-4 mr-2" />
                  Start Demo
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Features Highlight */}
        <div className="max-w-4xl mx-auto mt-12">
          <Separator className="mb-8" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Secure & Authenticated</h4>
              <p className="text-sm text-gray-600">
                Every message is cryptographically signed and validated with API keys
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Real-time Monitoring</h4>
              <p className="text-sm text-gray-600">
                Track message delivery, processing status, and performance metrics
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Audit Compliance</h4>
              <p className="text-sm text-gray-600">
                Complete audit trail with immutable logging for regulatory compliance
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="max-w-2xl mx-auto mt-12 text-center">
          <Card>
            <CardContent className="p-8">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                Ready to Build with A2A Protocol?
              </h3>
              <p className="text-gray-600 mb-6">
                Get started with our comprehensive documentation and SDKs to integrate 
                secure agent-to-agent communication into your AI workflows.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/quick-start">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/api-docs">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    View API Docs
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
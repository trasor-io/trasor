import { Button } from "@/components/ui/button";
import { ExternalLink, Download, Code, Terminal } from "lucide-react";

export default function SDKSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 mb-4">
            Ready-to-use SDKs
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Get started in minutes with our official SDKs. Zero dependencies, full TypeScript support, and comprehensive documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Python SDK */}
          <div className="bg-neutral-50 p-8 rounded-lg border border-neutral-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Code className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-neutral-900">Python SDK</h3>
                <p className="text-sm text-neutral-600">For CrewAI, LangChain, and custom agents</p>
              </div>
            </div>
            
            <div className="bg-neutral-900 rounded-lg p-4 mb-4">
              <code className="text-green-400 text-sm font-mono">
                pip install trasor-sdk
              </code>
            </div>
            
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-between"
                onClick={() => window.open('/sdk', '_blank')}
                title="Trasor.io Python SDK Documentation - Integration guides for CrewAI and LangChain"
              >
                <span className="flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  View Python SDK
                </span>
                <ExternalLink className="w-4 h-4" />
              </Button>
              <p className="text-xs text-neutral-500">
                Includes integrations for <a href="https://www.crewai.io/" title="CrewAI official website" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">CrewAI</a> and <a href="https://python.langchain.com/" title="LangChain documentation" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">LangChain</a> frameworks
              </p>
            </div>
          </div>

          {/* Node.js SDK */}
          <div className="bg-neutral-50 p-8 rounded-lg border border-neutral-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Code className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-neutral-900">Node.js SDK</h3>
                <p className="text-sm text-neutral-600">For Express, NestJS, and modern Node.js apps</p>
              </div>
            </div>
            
            <div className="bg-neutral-900 rounded-lg p-4 mb-4">
              <code className="text-green-400 text-sm font-mono">
                npm install trasorio-sdk
              </code>
            </div>
            
            <div className="space-y-3">
              <Button 
                className="w-full justify-between bg-primary text-white hover:bg-primary/90 hover:shadow-lg transition-all duration-200"
                onClick={() => window.open('https://www.npmjs.com/package/trasorio-sdk', '_blank')}
                title="NPM package trasorio-sdk - Official Trasor.io Node.js SDK"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Official Node.js SDK → npm
                </span>
                <ExternalLink className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-between"
                onClick={() => window.open('/sdk', '_blank')}
                title="Trasor.io SDK Documentation - Complete integration guides"
              >
                <span className="flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  View Documentation
                </span>
                <ExternalLink className="w-4 h-4" />
              </Button>
              <p className="text-xs text-neutral-500">
                Perfect for <a href="https://expressjs.com/" title="Express.js official website" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">Express.js</a>, <a href="https://nestjs.com/" title="NestJS official website" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline">NestJS</a>, and modern Node.js applications
              </p>
            </div>
          </div>
        </div>

        {/* Quick Start Code Examples */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h3 className="text-2xl font-semibold text-neutral-900 mb-8 text-center">
            Quick Start Examples
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Python Example */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <h4 className="font-semibold text-neutral-900">Python</h4>
              </div>
              <div className="bg-neutral-900 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm text-neutral-300">
                  <code>{`from trasor import TrasorClient

client = TrasorClient("trasor_live_...")

# Log AI agent activity
client.log_event(
    agent_name="data_processor",
    action="process_customer_data",
    inputs={"customer_id": "123"},
    outputs={"status": "processed"},
    status="success"
)`}</code>
                </pre>
              </div>
            </div>

            {/* Node.js Example */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h4 className="font-semibold text-neutral-900">Node.js</h4>
              </div>
              <div className="bg-neutral-900 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm text-neutral-300">
                  <code>{`const { TrasorClient } = require('trasorio-sdk');

const client = new TrasorClient('trasor_live_...');

// Log AI agent activity
await client.logEvent({
  agentName: 'data_processor',
  action: 'process_customer_data',
  inputs: { customerId: '123' },
  outputs: { status: 'processed' },
  status: 'success'
});`}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
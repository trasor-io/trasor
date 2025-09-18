/**
 * Example usage of the Trasor.io Node.js SDK (trasorio-sdk)
 * 
 * This file demonstrates various ways to use the SDK in real applications.
 * Replace 'your_api_key_here' with your actual Trasor.io API key.
 * 
 * Installation: npm install trasorio-sdk
 */

// For testing with local development, use relative path
const { TrasorClient, TrasorError, AuthenticationError, ValidationError, APIError } = require('./index.js');

// For production usage, install and import:
// const { TrasorClient, TrasorError, AuthenticationError, ValidationError, APIError } = require('trasorio-sdk');

// Example 1: Basic usage
async function basicUsageExample() {
  console.log('=== Basic Usage Example ===');
  
  try {
    // Initialize client (replace with your actual API key)
    const client = new TrasorClient('trasor_live_your_api_key_here');
    
    // Log a simple event
    const response = await client.logEvent({
      agentName: 'data_processor',
      action: 'process_customer_data',
      status: 'success'
    });
    
    console.log(`✅ Log created with ID: ${response.id}`);
    console.log(`✅ Hash: ${response.hash}`);
    
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.log('❌ Invalid API key. Please check your credentials.');
    } else if (error instanceof ValidationError) {
      console.log(`❌ Validation error: ${error.message}`);
    } else if (error instanceof APIError) {
      console.log(`❌ API error: ${error.message}`);
    } else {
      console.log(`❌ Unexpected error: ${error.message}`);
    }
  }
}

// Example 2: Comprehensive logging with all parameters
async function comprehensiveLoggingExample() {
  console.log('\n=== Comprehensive Logging Example ===');
  
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    
    const response = await client.logEvent({
      agentName: 'email_agent',
      action: 'send_notification',
      inputs: {
        recipient: 'user@example.com',
        template: 'welcome_email',
        personalization: { name: 'John Doe' }
      },
      outputs: {
        messageId: 'msg_123456',
        status: 'sent',
        deliveryTime: '2024-01-14T10:30:00Z'
      },
      metadata: {
        campaignId: 'camp_789',
        abTestVariant: 'A',
        processingTime: '1.2s'
      },
      workflowId: 'workflow_456',
      status: 'success'
    });
    
    console.log(`✅ Comprehensive log created: ${response.id}`);
    console.log(`✅ Agent: ${response.agentId}`);
    console.log(`✅ Action: ${response.action}`);
    console.log(`✅ Verified: ${response.verified}`);
    
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Example 3: Express.js middleware simulation
async function expressMiddlewareExample() {
  console.log('\n=== Express.js Middleware Example ===');
  
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    
    // Simulate an HTTP request
    const simulatedRequest = {
      method: 'GET',
      url: '/api/users',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      ip: '192.168.1.100'
    };
    
    const simulatedResponse = {
      statusCode: 200,
      responseTime: 45
    };
    
    await client.logEvent({
      agentName: 'express_server',
      action: 'api_request',
      inputs: {
        method: simulatedRequest.method,
        url: simulatedRequest.url,
        userAgent: simulatedRequest.userAgent
      },
      outputs: {
        statusCode: simulatedResponse.statusCode,
        responseTime: `${simulatedResponse.responseTime}ms`
      },
      metadata: {
        framework: 'express',
        ip: simulatedRequest.ip
      },
      status: simulatedResponse.statusCode < 400 ? 'success' : 'error'
    });
    
    console.log('✅ Express middleware logging simulated');
    
  } catch (error) {
    console.log(`❌ Middleware error: ${error.message}`);
  }
}

// Example 4: Batch operations with workflow tracking
async function batchOperationsExample() {
  console.log('\n=== Batch Operations Example ===');
  
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    const workflowId = `batch_processing_${Date.now()}`;
    
    // Simulate batch processing steps
    const steps = [
      { agent: 'data_validator', action: 'validate_input', status: 'success' },
      { agent: 'data_processor', action: 'process_data', status: 'success' },
      { agent: 'data_enricher', action: 'enrich_data', status: 'success' },
      { agent: 'data_exporter', action: 'export_results', status: 'success' }
    ];
    
    const logIds = [];
    
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const response = await client.logEvent({
        agentName: step.agent,
        action: step.action,
        inputs: { batchItem: i + 1 },
        outputs: { processingOrder: i + 1 },
        metadata: { batchId: 'batch_001' },
        workflowId: workflowId,
        status: step.status
      });
      logIds.push(response.id);
    }
    
    console.log(`✅ Batch processing logged: ${logIds.length} events`);
    console.log(`✅ Workflow ID: ${workflowId}`);
    
  } catch (error) {
    console.log(`❌ Batch processing error: ${error.message}`);
  }
}

// Example 5: AI Agent workflow simulation
async function aiAgentWorkflowExample() {
  console.log('\n=== AI Agent Workflow Example ===');
  
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    const workflowId = `ai_workflow_${Date.now()}`;
    
    // Simulate AI agent workflow
    const agents = ['research_analyst', 'content_writer', 'editor'];
    
    // Log workflow start
    await client.logEvent({
      agentName: 'workflow_orchestrator',
      action: 'start_workflow',
      inputs: { agents, task: 'Create blog post about AI trends' },
      metadata: { framework: 'custom', version: '1.0.0' },
      workflowId: workflowId,
      status: 'started'
    });
    
    // Log each agent's work
    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      await client.logEvent({
        agentName: agent,
        action: 'execute_task',
        inputs: { taskOrder: i + 1 },
        outputs: { status: 'completed', duration: `${i + 2}.${i}s` },
        metadata: { framework: 'custom', agentRole: agent },
        workflowId: workflowId,
        status: 'success'
      });
    }
    
    // Log workflow completion
    await client.logEvent({
      agentName: 'workflow_orchestrator',
      action: 'complete_workflow',
      outputs: { finalResult: 'Blog post created successfully' },
      metadata: { framework: 'custom', totalAgents: agents.length },
      workflowId: workflowId,
      status: 'completed'
    });
    
    console.log('✅ AI agent workflow logged successfully');
    
  } catch (error) {
    console.log(`❌ AI workflow error: ${error.message}`);
  }
}

// Example 6: Error handling showcase
async function errorHandlingExample() {
  console.log('\n=== Error Handling Example ===');
  
  // Test with invalid API key
  try {
    const client = new TrasorClient('trasor_live_invalid_key');
    await client.logEvent({
      agentName: 'test_agent',
      action: 'test_action'
    });
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.log('✅ Correctly caught authentication error');
    }
  }
  
  // Test with invalid parameters
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    await client.logEvent({
      agentName: '', // Invalid empty agent name
      action: 'test_action'
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✅ Correctly caught validation error');
    }
  }
  
  // Test with invalid parameter types
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    await client.logEvent({
      agentName: 'test_agent',
      action: 'test_action',
      inputs: 'invalid_input' // Should be object, not string
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✅ Correctly caught parameter validation error');
    }
  }
}

// Example 7: Debug mode demonstration
async function debugModeExample() {
  console.log('\n=== Debug Mode Example ===');
  
  try {
    // Enable debug mode
    const client = new TrasorClient('trasor_live_your_api_key_here', { debug: true });
    
    console.log('Debug mode enabled - you should see detailed logging below:');
    
    await client.logEvent({
      agentName: 'debug_agent',
      action: 'test_debug_mode',
      metadata: { debugMode: true }
    });
    
    console.log('✅ Debug mode example completed');
    
  } catch (error) {
    console.log(`❌ Debug mode error: ${error.message}`);
  }
}

// Example 8: Retrieve and analyze logs
async function retrieveLogsExample() {
  console.log('\n=== Retrieve Logs Example ===');
  
  try {
    const client = new TrasorClient('trasor_live_your_api_key_here');
    
    // Get recent logs
    const logsResponse = await client.getLogs({ limit: 10 });
    const logs = logsResponse.logs;
    const pagination = logsResponse.pagination;
    
    console.log(`✅ Retrieved ${logs.length} logs`);
    console.log(`✅ Total logs available: ${pagination.total}`);
    
    // Analyze logs
    if (logs.length > 0) {
      console.log('\nLog Analysis:');
      const agents = {};
      for (const log of logs) {
        const agent = log.agentId;
        agents[agent] = (agents[agent] || 0) + 1;
      }
      
      console.log('Agent activity:');
      for (const [agent, count] of Object.entries(agents)) {
        console.log(`  ${agent}: ${count} events`);
      }
    }
    
    // Get account stats
    const stats = await client.getStats();
    console.log(`\n✅ Account Stats:`);
    console.log(`  Total logs: ${stats.totalLogs}`);
    console.log(`  Chain integrity: ${stats.chainIntegrity}%`);
    
    // Verify chain integrity
    const verification = await client.verifyChain();
    console.log(`\n✅ Chain Verification:`);
    console.log(`  Chain valid: ${verification.isValid}`);
    
  } catch (error) {
    console.log(`❌ Retrieval error: ${error.message}`);
  }
}

// Main function to run all examples
async function runExamples() {
  console.log('🚀 Trasor.io Node.js SDK Examples');
  console.log('===================================');
  
  console.log('\n📝 Note: Replace "trasor_live_your_api_key_here" with your actual API key');
  console.log('🔑 Get your API key at: https://trasor.io/settings\n');
  
  // Comment out the examples you don't want to run
  // await basicUsageExample();
  // await comprehensiveLoggingExample();
  // await expressMiddlewareExample();
  // await batchOperationsExample();
  // await aiAgentWorkflowExample();
  // await errorHandlingExample();
  // await debugModeExample();
  // await retrieveLogsExample();
  
  console.log('\n✅ Examples completed. Uncomment functions above to run with your API key.');
}

// Run examples if this file is executed directly
if (require.main === module) {
  runExamples().catch(console.error);
}

module.exports = {
  basicUsageExample,
  comprehensiveLoggingExample,
  expressMiddlewareExample,
  batchOperationsExample,
  aiAgentWorkflowExample,
  errorHandlingExample,
  debugModeExample,
  retrieveLogsExample
};
#!/usr/bin/env node
/**
 * A2A Tenant Isolation Unit Tests
 * Comprehensive test suite to prove tenant isolation for A2A Protocol routes
 */

import http from 'http';
import assert from 'assert';

const API_BASE = 'http://localhost:5000';

// Test users with different tenant IDs
const testUsers = [
  { id: 60, email: 'traff27@aol.com', apiKey: 'trasor_live_26875df5b6537be3331e554e08aae77d94acdf24e7236378126a89c72d8ba17d' },
  { id: 59, email: 'hallros@pm.me', apiKey: 'trasor_live_7760b433607fcb013a38b8a446c8174cecdf19635a4afa126e088ad6685aedf6' }
];

// Helper function to make API requests
function makeRequest(method, path, data, apiKey) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Test suite
async function runTests() {
  console.log('🧪 A2A Tenant Isolation Tests');
  console.log('==============================\n');

  let passed = 0;
  let total = 0;

  const test = async (name, testFn) => {
    total++;
    console.log(`Test ${total}: ${name}`);
    try {
      await testFn();
      console.log('✅ PASSED\n');
      passed++;
    } catch (error) {
      console.log(`❌ FAILED: ${error.message}\n`);
    }
  };

  // Test 1: Feature flag disabled by default
  await test('A2A routes should be disabled when ENABLE_A2A=false', async () => {
    const response = await makeRequest('GET', '/v1/a2a/messages', null, testUsers[0].apiKey);
    assert.strictEqual(response.status, 404);
    assert.strictEqual(response.data.message, 'A2A Protocol not available');
  });

  console.log('🔧 Temporarily enabling A2A for tenant isolation tests...');
  process.env.ENABLE_A2A = 'true';
  
  // Wait for server restart
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: Authentication required
  await test('A2A routes should reject unauthenticated requests', async () => {
    const response = await makeRequest('GET', '/v1/a2a/messages', null, 'invalid-key');
    assert.strictEqual(response.status, 401);
  });

  // Test 3: Create A2A messages for different tenants
  let user1MessageId, user2MessageId;
  
  await test('Create A2A message for User 1 (tenant isolation)', async () => {
    const messageData = {
      senderId: 'agent-1',
      recipientId: 'agent-2',
      action: 'test_message',
      payload: 'Test payload for user 1'
    };
    
    const response = await makeRequest('POST', '/v1/a2a/send', messageData, testUsers[0].apiKey);
    assert.strictEqual(response.status, 201);
    assert(response.data.id);
    user1MessageId = response.data.id;
    console.log(`  📝 Created message ID ${user1MessageId} for User 1`);
  });

  await test('Create A2A message for User 2 (tenant isolation)', async () => {
    const messageData = {
      senderId: 'agent-3',
      recipientId: 'agent-4', 
      action: 'test_message',
      payload: 'Test payload for user 2'
    };
    
    const response = await makeRequest('POST', '/v1/a2a/send', messageData, testUsers[1].apiKey);
    assert.strictEqual(response.status, 201);
    assert(response.data.id);
    user2MessageId = response.data.id;
    console.log(`  📝 Created message ID ${user2MessageId} for User 2`);
  });

  // Test 4: Tenant isolation for message retrieval
  await test('User 1 should only see their own A2A messages', async () => {
    const response = await makeRequest('GET', '/v1/a2a/messages', null, testUsers[0].apiKey);
    assert.strictEqual(response.status, 200);
    assert(Array.isArray(response.data));
    
    // Verify all messages belong to user 1
    response.data.forEach(message => {
      assert(message.senderId === 'agent-1' || message.recipientId === 'agent-2', 
        `Message ${message.id} doesn't belong to User 1`);
    });
    console.log(`  🔍 User 1 sees ${response.data.length} messages (all theirs)`);
  });

  await test('User 2 should only see their own A2A messages', async () => {
    const response = await makeRequest('GET', '/v1/a2a/messages', null, testUsers[1].apiKey);
    assert.strictEqual(response.status, 200);
    assert(Array.isArray(response.data));
    
    // Verify all messages belong to user 2
    response.data.forEach(message => {
      assert(message.senderId === 'agent-3' || message.recipientId === 'agent-4',
        `Message ${message.id} doesn't belong to User 2`);
    });
    console.log(`  🔍 User 2 sees ${response.data.length} messages (all theirs)`);
  });

  // Test 5: Cross-tenant access prevention
  await test('User 1 cannot access User 2\'s message by ID', async () => {
    const response = await makeRequest('PATCH', `/v1/a2a/messages/${user2MessageId}/status`, 
      { status: 'processed' }, testUsers[0].apiKey);
    // This should fail because the message doesn't belong to User 1
    assert.notEqual(response.status, 200);
  });

  // Test 6: Policy tenant isolation  
  let user1PolicyId, user2PolicyId;
  
  await test('Create A2A policy for User 1', async () => {
    const policyData = {
      name: 'User1 Policy',
      description: 'Test policy for user 1',
      rules: '{"allow": ["agent-1", "agent-2"]}'
    };
    
    const response = await makeRequest('POST', '/v1/a2a/policies', policyData, testUsers[0].apiKey);
    assert.strictEqual(response.status, 201);
    user1PolicyId = response.data.id;
    console.log(`  📋 Created policy ID ${user1PolicyId} for User 1`);
  });

  await test('Create A2A policy for User 2', async () => {
    const policyData = {
      name: 'User2 Policy',
      description: 'Test policy for user 2',
      rules: '{"allow": ["agent-3", "agent-4"]}'
    };
    
    const response = await makeRequest('POST', '/v1/a2a/policies', policyData, testUsers[1].apiKey);
    assert.strictEqual(response.status, 201);
    user2PolicyId = response.data.id;
    console.log(`  📋 Created policy ID ${user2PolicyId} for User 2`);
  });

  await test('User 1 should only see their own policies', async () => {
    const response = await makeRequest('GET', '/v1/a2a/policies', null, testUsers[0].apiKey);
    assert.strictEqual(response.status, 200);
    assert(Array.isArray(response.data));
    
    // Verify all policies belong to user 1
    response.data.forEach(policy => {
      assert(policy.name.includes('User1') || !policy.name.includes('User2'),
        `Policy ${policy.id} doesn't belong to User 1`);
    });
    console.log(`  📋 User 1 sees ${response.data.length} policies (all theirs)`);
  });

  await test('User 1 cannot access User 2\'s policy', async () => {
    const response = await makeRequest('GET', `/v1/a2a/policies/${user2PolicyId}`, null, testUsers[0].apiKey);
    assert.notEqual(response.status, 200);
  });

  // Test 7: Workflow tenant isolation
  let user1WorkflowId;
  
  await test('Create A2A workflow for User 1', async () => {
    const workflowData = {
      name: 'User1 Workflow',
      description: 'Test workflow for user 1',
      config: '{"steps": ["step1", "step2"]}'
    };
    
    const response = await makeRequest('POST', '/v1/a2a/workflows', workflowData, testUsers[0].apiKey);
    assert.strictEqual(response.status, 201);
    user1WorkflowId = response.data.id;
    console.log(`  ⚙️ Created workflow ID ${user1WorkflowId} for User 1`);
  });

  await test('User 2 cannot see User 1\'s workflows', async () => {
    const response = await makeRequest('GET', '/v1/a2a/workflows', null, testUsers[1].apiKey);
    assert.strictEqual(response.status, 200);
    assert(Array.isArray(response.data));
    
    // Should not contain User 1's workflow
    const hasUser1Workflow = response.data.some(wf => wf.name === 'User1 Workflow');
    assert(!hasUser1Workflow, 'User 2 should not see User 1\'s workflows');
    console.log(`  ⚙️ User 2 sees ${response.data.length} workflows (none from User 1)`);
  });

  // Disable A2A again
  delete process.env.ENABLE_A2A;
  console.log('🔧 A2A disabled again for production safety\n');

  // Summary
  console.log('📊 Test Summary');
  console.log('===============');
  console.log(`Total tests: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${total - passed}`);
  
  if (passed === total) {
    console.log('\n🎉 All tests passed! Tenant isolation is working correctly.');
    process.exit(0);
  } else {
    console.log('\n❌ Some tests failed. Check tenant isolation implementation.');
    process.exit(1);
  }
}

// Run the tests
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests, makeRequest };
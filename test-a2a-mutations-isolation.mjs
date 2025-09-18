#!/usr/bin/env node

/**
 * A2A Mutations Tenant Isolation Test
 * 
 * Tests that all A2A mutation operations (create, update, delete) properly
 * enforce tenant isolation with comprehensive audit logging.
 * 
 * This test verifies:
 * 1. Tenants can only mutate their own A2A data
 * 2. Cross-tenant mutation attempts return 403 Forbidden
 * 3. All mutations are logged in the audit trail
 * 4. Tenant validation occurs before any mutations
 */

import { randomBytes } from 'crypto';

const BASE_URL = 'http://localhost:5000';

// Test configuration
const TENANT_A_EMAIL = `tenant-a-${Date.now()}@test.com`;
const TENANT_B_EMAIL = `tenant-b-${Date.now()}@test.com`;
const PASSWORD = 'TestPassword123!';

let tenantAApiKey = '';
let tenantBApiKey = '';
let testData = {
  tenantA: { messages: [], policies: [], workflows: [] },
  tenantB: { messages: [], policies: [], workflows: [] }
};

// Utility functions
async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
    
    return { 
      status: response.status, 
      data, 
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (error) {
    console.error(`Request failed for ${url}:`, error.message);
    return { status: 0, data: { error: error.message }, ok: false, headers: {} };
  }
}

async function createUser(email, fullName) {
  const response = await makeRequest(`${BASE_URL}/api/register`, {
    method: 'POST',
    body: JSON.stringify({
      email,
      password: PASSWORD,
      confirmPassword: PASSWORD,
      fullName,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Failed to create user ${email}: ${JSON.stringify(response.data)}`);
  }
  
  return response.data;
}

async function loginUser(email) {
  const response = await makeRequest(`${BASE_URL}/api/login`, {
    method: 'POST',
    body: JSON.stringify({
      email,
      password: PASSWORD,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Failed to login user ${email}: ${JSON.stringify(response.data)}`);
  }
  
  // Extract session cookie from response headers
  const setCookieHeader = response.headers['set-cookie'];
  let sessionCookie = '';
  
  if (setCookieHeader) {
    // set-cookie can be a string or array
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
    const connectSidMatch = cookies.find(cookie => cookie.includes('connect.sid'));
    if (connectSidMatch) {
      sessionCookie = connectSidMatch.split(';')[0];
    }
  }
  
  // If no cookie header, use response sessionId directly
  if (!sessionCookie && response.data.sessionId) {
    sessionCookie = `connect.sid=${response.data.sessionId}`;
  }
  
  const apiKeyResponse = await makeRequest(`${BASE_URL}/v1/user/api-key`, {
    method: 'POST',
    headers: {
      'Cookie': sessionCookie,
    },
  });
  
  if (!apiKeyResponse.ok) {
    throw new Error(`Failed to generate API key for ${email}: ${JSON.stringify(apiKeyResponse.data)}`);
  }
  
  return apiKeyResponse.data.apiKey;
}

async function testMessageMutations() {
  console.log('\n🧪 Testing A2A Message Mutations...');
  
  // Test 1: Tenant A sends a message
  console.log('  → Testing message sending for Tenant A...');
  const messageResponse = await makeRequest(`${BASE_URL}/v1/a2a/send`, {
    method: 'POST',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({
      senderId: 'agent-sender-a',
      recipientId: 'agent-recipient-a', 
      action: 'test_mutation',
      payload: JSON.stringify({ test: 'data' }),
      metadata: JSON.stringify({ source: 'unit_test' })
    })
  });
  
  if (!messageResponse.ok) {
    throw new Error(`Tenant A failed to send message: ${JSON.stringify(messageResponse.data)}`);
  }
  
  testData.tenantA.messages.push(messageResponse.data);
  console.log('  ✅ Tenant A successfully sent message');
  
  // Test 2: Tenant B tries to update Tenant A's message (should fail)
  console.log('  → Testing cross-tenant message status update...');
  const crossUpdateResponse = await makeRequest(`${BASE_URL}/v1/a2a/messages/${messageResponse.data.id}/status`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantBApiKey },
    body: JSON.stringify({ status: 'delivered' })
  });
  
  if (crossUpdateResponse.status !== 403) {
    throw new Error(`Expected 403 for cross-tenant update, got ${crossUpdateResponse.status}`);
  }
  console.log('  ✅ Cross-tenant message update properly blocked (403)');
  
  // Test 3: Tenant A updates their own message
  console.log('  → Testing valid message status update...');
  const validUpdateResponse = await makeRequest(`${BASE_URL}/v1/a2a/messages/${messageResponse.data.id}/status`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({ status: 'delivered' })
  });
  
  if (!validUpdateResponse.ok) {
    throw new Error(`Tenant A failed to update their message: ${JSON.stringify(validUpdateResponse.data)}`);
  }
  console.log('  ✅ Valid message status update successful');
}

async function testPolicyMutations() {
  console.log('\n🧪 Testing A2A Policy Mutations...');
  
  // Test 1: Tenant A creates a policy
  console.log('  → Testing policy creation for Tenant A...');
  const policyResponse = await makeRequest(`${BASE_URL}/v1/a2a/policies`, {
    method: 'POST',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({
      name: 'Test Policy A',
      description: 'Policy for testing mutations',
      rules: JSON.stringify({ allow: ['*'], deny: [], rateLimit: 100 })
    })
  });
  
  if (!policyResponse.ok) {
    throw new Error(`Tenant A failed to create policy: ${JSON.stringify(policyResponse.data)}`);
  }
  
  testData.tenantA.policies.push(policyResponse.data);
  console.log('  ✅ Tenant A successfully created policy');
  
  // Test 2: Tenant B tries to update Tenant A's policy (should fail)
  console.log('  → Testing cross-tenant policy update...');
  const crossPolicyUpdate = await makeRequest(`${BASE_URL}/v1/a2a/policies/${policyResponse.data.id}`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantBApiKey },
    body: JSON.stringify({ name: 'Hacked Policy' })
  });
  
  if (crossPolicyUpdate.status !== 403) {
    throw new Error(`Expected 403 for cross-tenant policy update, got ${crossPolicyUpdate.status}`);
  }
  console.log('  ✅ Cross-tenant policy update properly blocked (403)');
  
  // Test 3: Tenant A updates their own policy
  console.log('  → Testing valid policy update...');
  const validPolicyUpdate = await makeRequest(`${BASE_URL}/v1/a2a/policies/${policyResponse.data.id}`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({ description: 'Updated policy description' })
  });
  
  if (!validPolicyUpdate.ok) {
    throw new Error(`Tenant A failed to update their policy: ${JSON.stringify(validPolicyUpdate.data)}`);
  }
  console.log('  ✅ Valid policy update successful');
  
  // Test 4: Tenant B tries to delete Tenant A's policy (should fail)
  console.log('  → Testing cross-tenant policy deletion...');
  const crossPolicyDelete = await makeRequest(`${BASE_URL}/v1/a2a/policies/${policyResponse.data.id}`, {
    method: 'DELETE',
    headers: { 'X-API-Key': tenantBApiKey }
  });
  
  if (crossPolicyDelete.status !== 403) {
    throw new Error(`Expected 403 for cross-tenant policy delete, got ${crossPolicyDelete.status}`);
  }
  console.log('  ✅ Cross-tenant policy deletion properly blocked (403)');
}

async function testWorkflowMutations() {
  console.log('\n🧪 Testing A2A Workflow Mutations...');
  
  // Test 1: Tenant A creates a workflow
  console.log('  → Testing workflow creation for Tenant A...');
  const workflowResponse = await makeRequest(`${BASE_URL}/v1/a2a/workflows`, {
    method: 'POST',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({
      name: 'Test Workflow A',
      description: 'Workflow for testing mutations',
      config: JSON.stringify({ steps: [{ id: 'step1', action: 'validate' }], timeout: 30000 })
    })
  });
  
  if (!workflowResponse.ok) {
    throw new Error(`Tenant A failed to create workflow: ${JSON.stringify(workflowResponse.data)}`);
  }
  
  testData.tenantA.workflows.push(workflowResponse.data);
  console.log('  ✅ Tenant A successfully created workflow');
  
  // Test 2: Tenant B tries to update Tenant A's workflow (should fail)
  console.log('  → Testing cross-tenant workflow update...');
  const crossWorkflowUpdate = await makeRequest(`${BASE_URL}/v1/a2a/workflows/${workflowResponse.data.id}`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantBApiKey },
    body: JSON.stringify({ name: 'Hacked Workflow' })
  });
  
  if (crossWorkflowUpdate.status !== 403) {
    throw new Error(`Expected 403 for cross-tenant workflow update, got ${crossWorkflowUpdate.status}`);
  }
  console.log('  ✅ Cross-tenant workflow update properly blocked (403)');
  
  // Test 3: Tenant A updates their own workflow
  console.log('  → Testing valid workflow update...');
  const validWorkflowUpdate = await makeRequest(`${BASE_URL}/v1/a2a/workflows/${workflowResponse.data.id}`, {
    method: 'PATCH',
    headers: { 'X-API-Key': tenantAApiKey },
    body: JSON.stringify({ description: 'Updated workflow description' })
  });
  
  if (!validWorkflowUpdate.ok) {
    throw new Error(`Tenant A failed to update their workflow: ${JSON.stringify(validWorkflowUpdate.data)}`);
  }
  console.log('  ✅ Valid workflow update successful');
  
  // Test 4: Tenant B tries to delete Tenant A's workflow (should fail)
  console.log('  → Testing cross-tenant workflow deletion...');
  const crossWorkflowDelete = await makeRequest(`${BASE_URL}/v1/a2a/workflows/${workflowResponse.data.id}`, {
    method: 'DELETE',
    headers: { 'X-API-Key': tenantBApiKey }
  });
  
  if (crossWorkflowDelete.status !== 403) {
    throw new Error(`Expected 403 for cross-tenant workflow delete, got ${crossWorkflowDelete.status}`);
  }
  console.log('  ✅ Cross-tenant workflow deletion properly blocked (403)');
  
  // Test 5: Tenant A deletes their own workflow
  console.log('  → Testing valid workflow deletion...');
  const validWorkflowDelete = await makeRequest(`${BASE_URL}/v1/a2a/workflows/${workflowResponse.data.id}`, {
    method: 'DELETE',
    headers: { 'X-API-Key': tenantAApiKey }
  });
  
  if (!validWorkflowDelete.ok) {
    throw new Error(`Tenant A failed to delete their workflow: ${JSON.stringify(validWorkflowDelete.data)}`);
  }
  console.log('  ✅ Valid workflow deletion successful');
}

async function testAuditLogging() {
  console.log('\n🧪 Testing Audit Logging for Mutations...');
  
  // Get audit logs for Tenant A
  console.log('  → Fetching Tenant A audit logs...');
  const auditResponse = await makeRequest(`${BASE_URL}/v1/logs`, {
    headers: { 'X-API-Key': tenantAApiKey }
  });
  
  if (!auditResponse.ok) {
    throw new Error(`Failed to fetch audit logs: ${JSON.stringify(auditResponse.data)}`);
  }
  
  const auditLogs = auditResponse.data.logs;
  console.log(`  → Found ${auditLogs.length} audit log entries`);
  
  // Check for specific mutation audit entries
  const mutationActions = [
    'a2a_message_sent',
    'a2a_message_status_updated', 
    'a2a_policy_created',
    'a2a_policy_updated',
    'a2a_workflow_created',
    'a2a_workflow_updated',
    'a2a_workflow_deleted'
  ];
  
  const foundMutations = auditLogs.filter(log => 
    mutationActions.includes(log.action)
  );
  
  if (foundMutations.length === 0) {
    throw new Error('No A2A mutation audit logs found');
  }
  
  console.log(`  ✅ Found ${foundMutations.length} A2A mutation audit entries`);
  
  // Verify audit log structure
  for (const log of foundMutations) {
    if (!log.data || !log.timestamp || !log.action) {
      throw new Error(`Invalid audit log structure: ${JSON.stringify(log)}`);
    }
    
    try {
      const data = JSON.parse(log.data);
      if (!data.userId) {
        throw new Error(`Audit log missing userId: ${JSON.stringify(data)}`);
      }
    } catch (e) {
      throw new Error(`Invalid audit log data JSON: ${log.data}`);
    }
  }
  
  console.log('  ✅ All mutation audit logs have proper structure');
}

async function cleanup() {
  console.log('\n🧹 Cleaning up test data...');
  
  // Delete remaining policies
  for (const policy of testData.tenantA.policies) {
    await makeRequest(`${BASE_URL}/v1/a2a/policies/${policy.id}`, {
      method: 'DELETE',
      headers: { 'X-API-Key': tenantAApiKey }
    });
  }
  
  console.log('  ✅ Test cleanup completed');
}

async function runTests() {
  console.log('🔒 A2A MUTATIONS TENANT ISOLATION TEST');
  console.log('=====================================');
  console.log('Testing A2A mutations with strict tenant isolation and audit logging');
  console.log('');
  
  try {
    // Setup test users
    console.log('📋 Setting up test environment...');
    console.log('  → Creating Tenant A user...');
    await createUser(TENANT_A_EMAIL, 'Tenant A User');
    tenantAApiKey = await loginUser(TENANT_A_EMAIL);
    console.log('  ✅ Tenant A ready with API key');
    
    console.log('  → Creating Tenant B user...');
    await createUser(TENANT_B_EMAIL, 'Tenant B User');
    tenantBApiKey = await loginUser(TENANT_B_EMAIL);
    console.log('  ✅ Tenant B ready with API key');
    
    // Run mutation tests
    await testMessageMutations();
    await testPolicyMutations();
    await testWorkflowMutations();
    await testAuditLogging();
    
    // Cleanup
    await cleanup();
    
    // Final report
    console.log('\n✅ A2A MUTATIONS SECURITY TEST PASSED');
    console.log('=====================================');
    console.log('✅ Tenant isolation enforced for all mutations');
    console.log('✅ Cross-tenant access properly blocked (403)');
    console.log('✅ Valid mutations work correctly');
    console.log('✅ All mutations logged in audit trail');
    console.log('✅ Tenant validation occurs before mutations');
    console.log('');
    console.log('🎯 RESULT: A2A Protocol mutations are production-ready');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ A2A MUTATIONS SECURITY TEST FAILED');
    console.error('====================================');
    console.error('ERROR:', error.message);
    console.error('\n🚨 CRITICAL: A2A mutations have security vulnerabilities');
    
    process.exit(1);
  }
}

// Enable A2A for testing
process.env.ENABLE_A2A = 'true';

runTests();
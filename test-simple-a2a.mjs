#!/usr/bin/env node

/**
 * Simple A2A Test - Check if A2A routes are properly configured
 */

import { randomBytes } from 'crypto';

const BASE_URL = 'http://localhost:5000';

// Test configuration
const TEST_EMAIL = `test-${Date.now()}@test.com`;
const PASSWORD = 'TestPassword123!';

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

async function createAndLoginUser() {
  console.log('🔧 Creating test user...');
  
  // Create user
  const createResponse = await makeRequest(`${BASE_URL}/api/register`, {
    method: 'POST',
    body: JSON.stringify({
      email: TEST_EMAIL,
      password: PASSWORD,
      confirmPassword: PASSWORD,
      fullName: 'Test User',
    }),
  });
  
  if (!createResponse.ok) {
    throw new Error(`Failed to create user: ${JSON.stringify(createResponse.data)}`);
  }
  
  console.log('✅ User created successfully');
  
  // Login user
  const loginResponse = await makeRequest(`${BASE_URL}/api/login`, {
    method: 'POST',
    body: JSON.stringify({
      email: TEST_EMAIL,
      password: PASSWORD,
    }),
  });
  
  if (!loginResponse.ok) {
    throw new Error(`Failed to login: ${JSON.stringify(loginResponse.data)}`);
  }
  
  console.log('✅ User logged in successfully');
  
  // Extract session cookie
  const setCookieHeader = loginResponse.headers['set-cookie'];
  let sessionCookie = '';
  
  if (setCookieHeader) {
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
    const connectSidMatch = cookies.find(cookie => cookie.includes('connect.sid'));
    if (connectSidMatch) {
      sessionCookie = connectSidMatch.split(';')[0];
    }
  }
  
  if (!sessionCookie && loginResponse.data.sessionId) {
    sessionCookie = `connect.sid=${loginResponse.data.sessionId}`;
  }
  
  // Generate API key
  const apiKeyResponse = await makeRequest(`${BASE_URL}/v1/user/api-key`, {
    method: 'POST',
    headers: {
      'Cookie': sessionCookie,
    },
  });
  
  if (!apiKeyResponse.ok) {
    throw new Error(`Failed to generate API key: ${JSON.stringify(apiKeyResponse.data)}`);
  }
  
  console.log('✅ API key generated successfully');
  return apiKeyResponse.data.apiKey;
}

async function testA2ARoutes(apiKey) {
  console.log('\n🧪 Testing A2A Routes...');
  
  // Test 1: Try to send a message
  console.log('  → Testing A2A message send...');
  const sendResponse = await makeRequest(`${BASE_URL}/v1/a2a/send`, {
    method: 'POST',
    headers: { 'X-API-Key': apiKey },
    body: JSON.stringify({
      senderId: 'test-sender',
      recipientId: 'test-recipient',
      action: 'test_action',
      payload: JSON.stringify({ test: 'data' })
    })
  });
  
  console.log(`     Status: ${sendResponse.status}`);
  console.log(`     Response: ${JSON.stringify(sendResponse.data)}`);
  
  // Test 2: Try to get messages
  console.log('  → Testing A2A messages list...');
  const listResponse = await makeRequest(`${BASE_URL}/v1/a2a/messages`, {
    headers: { 'X-API-Key': apiKey }
  });
  
  console.log(`     Status: ${listResponse.status}`);
  console.log(`     Response: ${JSON.stringify(listResponse.data)}`);
  
  // Test 3: Try to get policies
  console.log('  → Testing A2A policies list...');
  const policiesResponse = await makeRequest(`${BASE_URL}/v1/a2a/policies`, {
    headers: { 'X-API-Key': apiKey }
  });
  
  console.log(`     Status: ${policiesResponse.status}`);
  console.log(`     Response: ${JSON.stringify(policiesResponse.data)}`);
  
  return { sendResponse, listResponse, policiesResponse };
}

async function runTest() {
  console.log('🔍 A2A ROUTES SIMPLE TEST');
  console.log('========================');
  
  try {
    const apiKey = await createAndLoginUser();
    const results = await testA2ARoutes(apiKey);
    
    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    console.log(`Send Message: ${results.sendResponse.status} (${results.sendResponse.ok ? 'SUCCESS' : 'FAILED'})`);
    console.log(`List Messages: ${results.listResponse.status} (${results.listResponse.ok ? 'SUCCESS' : 'FAILED'})`);
    console.log(`List Policies: ${results.policiesResponse.status} (${results.policiesResponse.ok ? 'SUCCESS' : 'FAILED'})`);
    
    // Check if A2A is enabled
    if (results.sendResponse.status === 404 && results.sendResponse.data.message?.includes('A2A Protocol not available')) {
      console.log('\n⚠️  A2A Protocol is DISABLED');
      console.log('   Set ENABLE_A2A=true environment variable to enable');
    } else if (results.sendResponse.status === 401) {
      console.log('\n⚠️  Authentication issue with A2A routes');
    } else if (results.sendResponse.ok) {
      console.log('\n✅ A2A Protocol is ENABLED and working');
    } else {
      console.log('\n❌ A2A Protocol has issues');
    }
    
  } catch (error) {
    console.error('\n❌ TEST FAILED');
    console.error('ERROR:', error.message);
  }
}

runTest();
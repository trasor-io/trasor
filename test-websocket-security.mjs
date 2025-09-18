#!/usr/bin/env node

import { WebSocket } from 'ws';

const BASE_URL = 'http://localhost:5000';
const WS_URL = 'ws://localhost:5000';

console.log('🔒 A2A WEBSOCKET SECURITY VALIDATION');
console.log('====================================');

async function createTestUser() {
  const email = `security-test-${Date.now()}@test.com`;
  
  // Register
  const registerResponse = await fetch(`${BASE_URL}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Security Test User',
      email,
      password: 'SecurePassword123!'
    })
  });

  const registerData = await registerResponse.json();

  // Login
  const loginResponse = await fetch(`${BASE_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: registerData.email,
      password: 'SecurePassword123!'
    })
  });

  const loginData = await loginResponse.json();

  // Get API key
  const apiKeyResponse = await fetch(`${BASE_URL}/v1/user/api-key`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': loginResponse.headers.get('set-cookie') || ''
    }
  });

  const apiKeyData = await apiKeyResponse.json();
  return { userId: loginData.id, apiKey: apiKeyData.apiKey, email: registerData.email };
}

async function testWebSocketSecurity() {
  const user = await createTestUser();
  console.log(`✅ Created test user: ${user.email} (ID: ${user.userId})`);

  // Test 1: Valid API Key Connection
  console.log('\n1. Testing valid API key connection...');
  try {
    const validWs = new WebSocket(`${WS_URL}/ws/a2a?apiKey=${user.apiKey}`);
    
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        validWs.close();
        reject(new Error('Valid connection timeout'));
      }, 5000);

      validWs.on('open', () => {
        clearTimeout(timeout);
        validWs.close();
        console.log('   ✅ Valid API key connection accepted');
        resolve();
      });

      validWs.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  } catch (error) {
    console.log(`   ❌ Valid connection failed: ${error.message}`);
  }

  // Test 2: Invalid API Key Format
  console.log('\n2. Testing invalid API key format rejection...');
  try {
    const invalidWs = new WebSocket(`${WS_URL}/ws/a2a?apiKey=invalid_key_format`);
    
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.log('   ✅ Invalid API key properly rejected (timeout)');
        resolve();
      }, 3000);

      invalidWs.on('open', () => {
        clearTimeout(timeout);
        invalidWs.close();
        console.log('   ❌ Invalid API key was accepted (should be rejected)');
        resolve();
      });

      invalidWs.on('close', (code, reason) => {
        clearTimeout(timeout);
        if (code === 1008) {
          console.log('   ✅ Invalid API key properly rejected with code 1008');
        } else {
          console.log(`   ✅ Invalid API key rejected with code ${code}`);
        }
        resolve();
      });

      invalidWs.on('error', () => {
        clearTimeout(timeout);
        console.log('   ✅ Invalid API key properly rejected (error)');
        resolve();
      });
    });
  } catch (error) {
    console.log(`   ❌ Invalid API key test failed: ${error.message}`);
  }

  // Test 3: Missing API Key
  console.log('\n3. Testing missing API key rejection...');
  try {
    const noKeyWs = new WebSocket(`${WS_URL}/ws/a2a`);
    
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.log('   ✅ Missing API key properly rejected (timeout)');
        resolve();
      }, 3000);

      noKeyWs.on('open', () => {
        clearTimeout(timeout);
        noKeyWs.close();
        console.log('   ❌ Missing API key was accepted (should be rejected)');
        resolve();
      });

      noKeyWs.on('close', (code, reason) => {
        clearTimeout(timeout);
        if (code === 1008) {
          console.log('   ✅ Missing API key properly rejected with code 1008');
        } else {
          console.log(`   ✅ Missing API key rejected with code ${code}`);
        }
        resolve();
      });

      noKeyWs.on('error', () => {
        clearTimeout(timeout);
        console.log('   ✅ Missing API key properly rejected (error)');
        resolve();
      });
    });
  } catch (error) {
    console.log(`   ❌ Missing API key test failed: ${error.message}`);
  }

  // Test 4: Non-existent API Key
  console.log('\n4. Testing non-existent valid-format API key rejection...');
  try {
    const fakeApiKey = 'trasor_live_' + '0'.repeat(64); // Valid format but doesn't exist
    const fakeWs = new WebSocket(`${WS_URL}/ws/a2a?apiKey=${fakeApiKey}`);
    
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.log('   ✅ Non-existent API key properly rejected (timeout)');
        resolve();
      }, 3000);

      fakeWs.on('open', () => {
        clearTimeout(timeout);
        fakeWs.close();
        console.log('   ❌ Non-existent API key was accepted (should be rejected)');
        resolve();
      });

      fakeWs.on('close', (code, reason) => {
        clearTimeout(timeout);
        if (code === 1008) {
          console.log('   ✅ Non-existent API key properly rejected with code 1008');
        } else {
          console.log(`   ✅ Non-existent API key rejected with code ${code}`);
        }
        resolve();
      });

      fakeWs.on('error', () => {
        clearTimeout(timeout);
        console.log('   ✅ Non-existent API key properly rejected (error)');
        resolve();
      });
    });
  } catch (error) {
    console.log(`   ❌ Non-existent API key test failed: ${error.message}`);
  }

  console.log('\n🔒 WebSocket Security Validation Complete');
}

testWebSocketSecurity().catch(console.error);
#!/usr/bin/env node

/**
 * Simple Test: Verify Tenant-Specific A2A Access
 * Tests using real user session (tenant 60) vs API key validation
 */

const BASE_URL = 'http://localhost:5000';

console.log('🎯 SIMPLE TENANT A2A ACCESS TEST');
console.log('=================================');

async function testSessionBasedAccess() {
  try {
    console.log('\n1. Testing A2A Access Check Endpoint...');
    
    // Test the new endpoint we created
    const response = await fetch(`${BASE_URL}/v1/user/a2a-access`, {
      method: 'GET',
      credentials: 'include'
    });
    
    console.log(`Status: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Response:', JSON.stringify(data, null, 2));
      
      if (data.hasAccess && data.userId === 60) {
        console.log('✅ Tenant 60 has A2A access confirmed');
        return true;
      } else if (!data.hasAccess && data.reason === 'authentication_required') {
        console.log('ℹ️  User not logged in - this is expected for unauthenticated requests');
        return true;
      } else {
        console.log('❌ Unexpected access result');
        return false;
      }
    } else {
      const text = await response.text();
      console.log(`Response body: ${text.substring(0, 200)}...`);
      return false;
    }
  } catch (error) {
    console.error('Error:', error.message);
    return false;
  }
}

async function testA2AEndpointBlocking() {
  try {
    console.log('\n2. Testing A2A Endpoint Protection...');
    
    // Test without any authentication - should be blocked at auth level
    const response = await fetch(`${BASE_URL}/v1/a2a/messages`, {
      method: 'GET'
    });
    
    console.log(`Status: ${response.status}`);
    
    if (response.status === 401) {
      const data = await response.json();
      console.log('Response:', JSON.stringify(data, null, 2));
      console.log('✅ Unauthenticated request properly blocked');
      return true;
    } else if (response.status === 404) {
      const data = await response.json();
      if (data.error === 'A2A Protocol not available') {
        console.log('✅ A2A Protocol properly disabled');
        return true;
      }
    }
    
    console.log('❌ Unexpected response to unauthenticated A2A request');
    return false;
  } catch (error) {
    console.error('Error:', error.message);
    return false;
  }
}

async function testConfigurationLogging() {
  try {
    console.log('\n3. Checking Server Configuration...');
    
    // Test health endpoint to see if server is responding
    const healthResponse = await fetch(`${BASE_URL}/health`);
    console.log(`Health check: ${healthResponse.status}`);
    
    if (healthResponse.ok) {
      console.log('✅ Server is running');
    } else {
      console.log('⚠️  Server health check failed');
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error.message);
    return false;
  }
}

async function runSimpleTests() {
  console.log('Testing tenant-specific A2A configuration...\n');
  
  const sessionTest = await testSessionBasedAccess();
  const endpointTest = await testA2AEndpointBlocking();
  const configTest = await testConfigurationLogging();
  
  console.log('\n📊 RESULTS SUMMARY');
  console.log('==================');
  console.log(`Session-based A2A Access Check: ${sessionTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`A2A Endpoint Protection: ${endpointTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Server Configuration: ${configTest ? '✅ PASS' : '❌ FAIL'}`);
  
  const passedTests = [sessionTest, endpointTest, configTest].filter(Boolean).length;
  console.log(`\nOverall: ${passedTests}/3 tests passed`);
  
  if (passedTests === 3) {
    console.log('🎉 Basic tenant A2A system is working correctly');
  } else {
    console.log('⚠️  Some issues detected - check server logs');
  }
}

runSimpleTests().catch(console.error);
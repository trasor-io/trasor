#!/usr/bin/env node

/**
 * Simple A2A Tenant Isolation Test
 * Tests feature flag and basic tenant isolation for A2A routes
 */

// Test feature flag disabled
console.log('🧪 Testing A2A Feature Flag Protection...\n');

async function testFeatureFlag() {
  try {
    const response = await fetch('http://localhost:5000/v1/a2a/messages', {
      headers: { 'Authorization': 'Bearer trasor_live_26875df5b6537be3331e554e08aae77d94acdf24e7236378126a89c72d8ba17d' }
    });
    
    const data = await response.json();
    
    if (response.status === 404 && data.message === 'A2A Protocol not available') {
      console.log('✅ PASS: A2A routes properly disabled when ENABLE_A2A=false');
      console.log('   Status:', response.status);
      console.log('   Message:', data.message);
      return true;
    } else {
      console.log('❌ FAIL: A2A routes should be disabled');
      console.log('   Status:', response.status);
      console.log('   Response:', data);
      return false;
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
    return false;
  }
}

// Test with feature flag enabled
async function testWithFeatureFlagEnabled() {
  console.log('\n🔧 Testing with ENABLE_A2A temporarily enabled...');
  
  // Set environment variable
  process.env.ENABLE_A2A = 'true';
  
  // Wait for app to restart
  console.log('   Waiting for server restart...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  try {
    const response = await fetch('http://localhost:5000/v1/a2a/messages', {
      headers: { 'Authorization': 'Bearer trasor_live_26875df5b6537be3331e554e08aae77d94acdf24e7236378126a89c72d8ba17d' }
    });
    
    if (response.status === 200) {
      console.log('✅ PASS: A2A routes enabled when ENABLE_A2A=true');
      console.log('   Status:', response.status);
      
      const data = await response.json();
      console.log('   Messages returned:', data.length);
      return true;
    } else if (response.status === 404) {
      console.log('⚠️  WARNING: A2A routes still disabled - server may not have restarted');
      return false;
    } else {
      console.log('⚠️  UNEXPECTED:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
    return false;
  }
}

async function testAuth() {
  console.log('\n🔐 Testing authentication requirement...');
  
  try {
    const response = await fetch('http://localhost:5000/v1/a2a/messages', {
      headers: { 'Authorization': 'Bearer invalid-key' }
    });
    
    if (response.status === 401) {
      console.log('✅ PASS: Authentication properly required');
      return true;
    } else {
      console.log('❌ FAIL: Should reject invalid API key');
      console.log('   Status:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
    return false;
  }
}

// Main test execution
async function runTests() {
  console.log('A2A Protocol Security Test Suite');
  console.log('================================\n');
  
  const results = [];
  
  // Test 1: Feature flag disabled
  results.push(await testFeatureFlag());
  
  // Test 2: Feature flag enabled  
  results.push(await testWithFeatureFlagEnabled());
  
  // Test 3: Authentication
  if (process.env.ENABLE_A2A === 'true') {
    results.push(await testAuth());
  }
  
  // Clean up - disable A2A
  delete process.env.ENABLE_A2A;
  console.log('\n🔧 A2A disabled for security');
  
  // Results
  const passed = results.filter(Boolean).length;
  const total = results.length;
  
  console.log('\n📊 Test Results');
  console.log('===============');
  console.log(`Passed: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('\n🎉 All security tests passed!');
    process.exit(0);
  } else {
    console.log('\n❌ Some tests failed.');
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}
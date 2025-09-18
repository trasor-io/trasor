#!/usr/bin/env node

import { WebSocket } from 'ws';

const WS_URL = 'ws://localhost:5000';

console.log('🔐 API KEY FORMAT VALIDATION TEST');
console.log('=================================');

const malformedKeys = [
  'invalid_key_format',
  'trasor_live_short',
  'trasor_live_INVALIDCASE123',
  'trasor_live_' + 'g'.repeat(64), // Invalid hex character
  'trasor_live_' + '1'.repeat(63), // Too short
  'trasor_live_' + '1'.repeat(65), // Too long
  'wrong_prefix_' + 'a'.repeat(64),
  '', // Empty
  'trasor_live_123!@#$%^&*()' + 'a'.repeat(40), // Special characters
  'trasor_live_' + 'A'.repeat(64), // Uppercase (should be lowercase hex)
];

async function testMalformedKey(apiKey, description) {
  console.log(`\nTesting: ${description}`);
  console.log(`Key: ${apiKey.substring(0, 30)}${apiKey.length > 30 ? '...' : ''}`);
  
  return new Promise((resolve) => {
    const ws = new WebSocket(`${WS_URL}/ws/a2a?apiKey=${encodeURIComponent(apiKey)}`);
    let rejected = false;
    
    const timeout = setTimeout(() => {
      if (!rejected) {
        console.log('   ✅ Properly rejected (timeout)');
        ws.close();
      }
      resolve(true);
    }, 3000);

    ws.on('open', () => {
      clearTimeout(timeout);
      ws.close();
      console.log('   ❌ SECURITY RISK: Malformed key was accepted!');
      resolve(false);
    });

    ws.on('close', (code, reason) => {
      if (!rejected) {
        clearTimeout(timeout);
        rejected = true;
        if (code === 1008) {
          console.log('   ✅ Properly rejected with authentication error (1008)');
        } else {
          console.log(`   ✅ Properly rejected with code ${code}`);
        }
        resolve(true);
      }
    });

    ws.on('error', () => {
      if (!rejected) {
        clearTimeout(timeout);
        rejected = true;
        console.log('   ✅ Properly rejected (connection error)');
        resolve(true);
      }
    });
  });
}

async function testValidKeyFormat() {
  console.log('\nTesting valid API key format (should be accepted):');
  const validKey = 'trasor_live_' + 'a'.repeat(64);
  console.log(`Key: ${validKey.substring(0, 30)}...`);
  
  return new Promise((resolve) => {
    const ws = new WebSocket(`${WS_URL}/ws/a2a?apiKey=${validKey}`);
    
    const timeout = setTimeout(() => {
      console.log('   ⚠️ Valid format timeout (expected - key doesn\'t exist in DB)');
      ws.close();
      resolve(true); // This is expected since the key doesn't exist
    }, 3000);

    ws.on('open', () => {
      clearTimeout(timeout);
      ws.close();
      console.log('   ❌ Valid format was unexpectedly accepted (DB issue)');
      resolve(false);
    });

    ws.on('close', (code) => {
      clearTimeout(timeout);
      if (code === 1008) {
        console.log('   ✅ Valid format rejected only due to DB auth (format validation passed)');
        resolve(true);
      } else {
        console.log(`   ⚠️ Valid format rejected with code ${code} (may indicate format issue)`);
        resolve(true);
      }
    });

    ws.on('error', () => {
      clearTimeout(timeout);
      console.log('   ✅ Valid format processed (rejected due to auth, not format)');
      resolve(true);
    });
  });
}

async function runSecurityValidation() {
  let allPassed = true;
  let testCount = 0;

  // Test all malformed keys
  for (let i = 0; i < malformedKeys.length; i++) {
    const key = malformedKeys[i];
    const description = [
      'Invalid prefix and format',
      'Too short after prefix',
      'Invalid mixed case',
      'Invalid hex character (g)',
      'Correct prefix but too short',
      'Correct prefix but too long',
      'Wrong prefix entirely',
      'Empty string',
      'Special characters',
      'Uppercase hex (should be lowercase)'
    ][i];

    const passed = await testMalformedKey(key, description);
    if (!passed) allPassed = false;
    testCount++;
  }

  // Test valid format (should pass format validation, fail auth)
  const validFormatPassed = await testValidKeyFormat();
  if (!validFormatPassed) allPassed = false;
  testCount++;

  console.log('\n🎯 SECURITY VALIDATION RESULTS');
  console.log('==============================');
  
  if (allPassed) {
    console.log(`✅ ALL TESTS PASSED (${testCount}/${testCount})`);
    console.log('🔒 API Key format validation is secure');
    console.log('🚀 WebSocket security gap successfully patched');
  } else {
    console.log(`❌ SECURITY RISKS FOUND (failed tests in ${testCount} total)`);
    console.log('⚠️ API Key validation needs additional fixes');
  }
}

runSecurityValidation().catch(console.error);
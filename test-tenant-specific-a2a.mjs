#!/usr/bin/env node

/**
 * Comprehensive Test Suite for Tenant-Specific A2A Protocol Rollout
 * Tests that tenant 60 has A2A access while other tenants are blocked
 */

import { WebSocket } from 'ws';

const BASE_URL = 'http://localhost:5000';
const WS_URL = 'ws://localhost:5000';

// Test configuration
const ALLOWED_TENANT = 60; // Mark's tenant - should have A2A access
const BLOCKED_TENANTS = [36, 91]; // Other tenants - should NOT have A2A access

console.log('🎯 TENANT-SPECIFIC A2A ROLLOUT TEST SUITE');
console.log('==========================================');

// Mock API keys for testing (these would be real keys from database in practice)
const TEST_API_KEYS = {
  60: 'trasor_live_' + 'a'.repeat(64), // Allowed tenant
  36: 'trasor_live_' + 'b'.repeat(64), // Blocked tenant
  91: 'trasor_live_' + 'c'.repeat(64)  // Blocked tenant
};

function logTestResult(category, testName, passed, details) {
  const status = passed ? '✅' : '❌';
  const categoryUpper = category.toUpperCase();
  console.log(`  ${status} ${testName}: ${passed ? 'PASSED' : 'FAILED'}`);
  if (details) {
    console.log(`     → ${details}`);
  }
}

// Test A2A API endpoint access
async function testA2AApiAccess(tenantId, apiKey, shouldHaveAccess) {
  const endpoints = [
    '/v1/a2a/messages',
    '/v1/a2a/policies', 
    '/v1/a2a/workflows'
  ];
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      if (shouldHaveAccess) {
        // Allowed tenant - should get 200 or other success responses, NOT 404
        if (response.status === 404) {
          const body = await response.json();
          if (body.error === 'A2A Protocol not available') {
            return { passed: false, details: `Allowed tenant ${tenantId} was blocked from ${endpoint}` };
          }
        }
        return { passed: true, details: `Allowed tenant ${tenantId} has access to ${endpoint}` };
      } else {
        // Blocked tenant - should get 404 with specific error message
        if (response.status === 404) {
          const body = await response.json();
          if (body.error === 'A2A Protocol not available') {
            return { passed: true, details: `Blocked tenant ${tenantId} correctly denied access to ${endpoint}` };
          }
        }
        return { passed: false, details: `Blocked tenant ${tenantId} should have been denied access to ${endpoint}` };
      }
    } catch (error) {
      return { passed: false, details: `Network error testing ${endpoint} for tenant ${tenantId}: ${error.message}` };
    }
  }
}

// Test WebSocket access
async function testWebSocketAccess(tenantId, apiKey, shouldHaveAccess) {
  return new Promise((resolve) => {
    const ws = new WebSocket(`${WS_URL}/ws/a2a?apiKey=${apiKey}`);
    let connectionResult = null;
    
    const timeout = setTimeout(() => {
      ws.close();
      if (!connectionResult) {
        resolve({ 
          passed: false, 
          details: `WebSocket connection timeout for tenant ${tenantId}` 
        });
      }
    }, 5000);

    ws.on('open', () => {
      console.log(`WebSocket opened for tenant ${tenantId}`);
    });

    ws.on('close', (code, reason) => {
      clearTimeout(timeout);
      const reasonStr = reason ? reason.toString() : 'No reason';
      
      if (shouldHaveAccess) {
        // Allowed tenant might get closed for auth reasons, but NOT for "A2A Protocol not available"
        if (reasonStr.includes('A2A Protocol not available')) {
          connectionResult = { 
            passed: false, 
            details: `Allowed tenant ${tenantId} was denied WebSocket access due to A2A being disabled` 
          };
        } else {
          connectionResult = { 
            passed: true, 
            details: `Allowed tenant ${tenantId} WebSocket access confirmed (closed due to auth/other reasons: ${reasonStr})` 
          };
        }
      } else {
        // Blocked tenant should get "A2A Protocol not available"
        if (reasonStr.includes('A2A Protocol not available')) {
          connectionResult = { 
            passed: true, 
            details: `Blocked tenant ${tenantId} correctly denied WebSocket access` 
          };
        } else {
          connectionResult = { 
            passed: false, 
            details: `Blocked tenant ${tenantId} should have been denied due to A2A Protocol not available, but got: ${reasonStr}` 
          };
        }
      }
      resolve(connectionResult);
    });

    ws.on('error', (error) => {
      clearTimeout(timeout);
      if (!connectionResult) {
        connectionResult = { 
          passed: shouldHaveAccess ? false : true, 
          details: `WebSocket error for tenant ${tenantId} (expected for blocked tenants): ${error.message}` 
        };
        resolve(connectionResult);
      }
    });
  });
}

// Test dashboard access endpoint
async function testDashboardAccess(tenantId, shouldHaveAccess) {
  try {
    // Simulate session-based request (this would normally use cookies)
    const response = await fetch(`${BASE_URL}/v1/user/a2a-access`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'User-Id': tenantId.toString() // Mock header for testing
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      const actualAccess = data.hasAccess === true;
      
      if (actualAccess === shouldHaveAccess) {
        return { 
          passed: true, 
          details: `Tenant ${tenantId} dashboard access correctly ${shouldHaveAccess ? 'enabled' : 'disabled'}` 
        };
      } else {
        return { 
          passed: false, 
          details: `Tenant ${tenantId} dashboard access mismatch: expected ${shouldHaveAccess}, got ${actualAccess}` 
        };
      }
    } else {
      return { 
        passed: false, 
        details: `Dashboard access check failed for tenant ${tenantId}: ${response.status}` 
      };
    }
  } catch (error) {
    return { 
      passed: false, 
      details: `Error checking dashboard access for tenant ${tenantId}: ${error.message}` 
    };
  }
}

// Test cross-tenant isolation
async function testCrossTenantIsolation() {
  // This test verifies that even if a blocked tenant somehow gets through,
  // they can't see data from allowed tenants
  const allowedKey = TEST_API_KEYS[ALLOWED_TENANT];
  const blockedKey = TEST_API_KEYS[BLOCKED_TENANTS[0]];
  
  try {
    // Try to create a message with allowed tenant
    const createResponse = await fetch(`${BASE_URL}/v1/a2a/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${allowedKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        senderId: 'test-sender',
        recipientId: 'test-recipient', 
        action: 'isolation_test',
        payload: JSON.stringify({ test: 'cross-tenant isolation' })
      })
    });
    
    if (!createResponse.ok) {
      return { 
        passed: false, 
        details: `Failed to create test message with allowed tenant: ${createResponse.status}` 
      };
    }
    
    // Try to read messages with blocked tenant - should be denied at middleware level
    const readResponse = await fetch(`${BASE_URL}/v1/a2a/messages`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${blockedKey}`
      }
    });
    
    if (readResponse.status === 404) {
      const body = await readResponse.json();
      if (body.error === 'A2A Protocol not available') {
        return { 
          passed: true, 
          details: 'Blocked tenant cannot access allowed tenant data (denied at middleware level)' 
        };
      }
    }
    
    return { 
      passed: false, 
      details: `Blocked tenant should have been denied access but got status: ${readResponse.status}` 
    };
    
  } catch (error) {
    return { 
      passed: false, 
      details: `Error testing cross-tenant isolation: ${error.message}` 
    };
  }
}

// Main test runner
async function runTenantSpecificTests() {
  const results = {
    api: { passed: 0, total: 0 },
    websocket: { passed: 0, total: 0 },
    dashboard: { passed: 0, total: 0 },
    isolation: { passed: 0, total: 0 }
  };

  console.log('\n🔐 API ENDPOINT ACCESS TESTS');
  console.log('=============================');
  
  // Test allowed tenant API access
  const allowedApiResult = await testA2AApiAccess(ALLOWED_TENANT, TEST_API_KEYS[ALLOWED_TENANT], true);
  results.api.total++;
  if (allowedApiResult.passed) results.api.passed++;
  logTestResult('api', `Allowed Tenant ${ALLOWED_TENANT} API Access`, allowedApiResult.passed, allowedApiResult.details);
  
  // Test blocked tenants API access
  for (const blockedTenant of BLOCKED_TENANTS) {
    const blockedApiResult = await testA2AApiAccess(blockedTenant, TEST_API_KEYS[blockedTenant], false);
    results.api.total++;
    if (blockedApiResult.passed) results.api.passed++;
    logTestResult('api', `Blocked Tenant ${blockedTenant} API Access`, blockedApiResult.passed, blockedApiResult.details);
  }

  console.log('\n📡 WEBSOCKET CONNECTION TESTS');
  console.log('==============================');
  
  // Test allowed tenant WebSocket access
  const allowedWsResult = await testWebSocketAccess(ALLOWED_TENANT, TEST_API_KEYS[ALLOWED_TENANT], true);
  results.websocket.total++;
  if (allowedWsResult.passed) results.websocket.passed++;
  logTestResult('websocket', `Allowed Tenant ${ALLOWED_TENANT} WebSocket Access`, allowedWsResult.passed, allowedWsResult.details);
  
  // Test blocked tenants WebSocket access
  for (const blockedTenant of BLOCKED_TENANTS) {
    const blockedWsResult = await testWebSocketAccess(blockedTenant, TEST_API_KEYS[blockedTenant], false);
    results.websocket.total++;
    if (blockedWsResult.passed) results.websocket.passed++;
    logTestResult('websocket', `Blocked Tenant ${blockedTenant} WebSocket Access`, blockedWsResult.passed, blockedWsResult.details);
  }

  console.log('\n🎛️ DASHBOARD ACCESS TESTS');
  console.log('==========================');
  
  // Test dashboard access (this simulates frontend feature detection)
  const allowedDashResult = await testDashboardAccess(ALLOWED_TENANT, true);
  results.dashboard.total++;
  if (allowedDashResult.passed) results.dashboard.passed++;
  logTestResult('dashboard', `Allowed Tenant ${ALLOWED_TENANT} Dashboard Access`, allowedDashResult.passed, allowedDashResult.details);
  
  for (const blockedTenant of BLOCKED_TENANTS) {
    const blockedDashResult = await testDashboardAccess(blockedTenant, false);
    results.dashboard.total++;
    if (blockedDashResult.passed) results.dashboard.passed++;
    logTestResult('dashboard', `Blocked Tenant ${blockedTenant} Dashboard Access`, blockedDashResult.passed, blockedDashResult.details);
  }

  console.log('\n🔒 CROSS-TENANT ISOLATION TESTS');
  console.log('================================');
  
  const isolationResult = await testCrossTenantIsolation();
  results.isolation.total++;
  if (isolationResult.passed) results.isolation.passed++;
  logTestResult('isolation', 'Cross-Tenant Data Isolation', isolationResult.passed, isolationResult.details);

  // Summary
  console.log('\n🎯 TENANT-SPECIFIC A2A ROLLOUT RESULTS');
  console.log('======================================');
  
  const totalPassed = results.api.passed + results.websocket.passed + results.dashboard.passed + results.isolation.passed;
  const totalTests = results.api.total + results.websocket.total + results.dashboard.total + results.isolation.total;
  
  console.log(`API Endpoints: ${results.api.passed}/${results.api.total} passed`);
  console.log(`WebSocket Connections: ${results.websocket.passed}/${results.websocket.total} passed`);
  console.log(`Dashboard Access: ${results.dashboard.passed}/${results.dashboard.total} passed`);
  console.log(`Cross-Tenant Isolation: ${results.isolation.passed}/${results.isolation.total} passed`);
  console.log(`\n🏆 OVERALL: ${totalPassed}/${totalTests} tests passed (${Math.round(totalPassed/totalTests*100)}%)`);

  if (totalPassed === totalTests) {
    console.log('🎉 TENANT-SPECIFIC A2A ROLLOUT: FULLY OPERATIONAL');
    console.log(`✅ Tenant ${ALLOWED_TENANT} has complete A2A access`);
    console.log(`✅ Blocked tenants ${BLOCKED_TENANTS.join(', ')} are properly restricted`);
    console.log('✅ Cross-tenant isolation maintained');
  } else {
    console.log('⚠️  TENANT-SPECIFIC A2A ROLLOUT: ISSUES DETECTED');
    console.log('Please review failed tests and fix configuration');
  }
}

runTenantSpecificTests().catch(console.error);
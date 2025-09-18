/**
 * Basic test suite for Trasor.io Node.js SDK (@trasorio/sdk)
 * 
 * Run with: npm test
 */

const { TrasorClient, TrasorError, AuthenticationError, ValidationError, APIError } = require('../index.js');

// Simple test framework
class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }
  
  test(name, fn) {
    this.tests.push({ name, fn });
  }
  
  async run() {
    console.log('🧪 Running Trasor.io Node.js SDK Tests');
    console.log('=====================================\n');
    
    for (const test of this.tests) {
      try {
        await test.fn();
        console.log(`✅ ${test.name}`);
        this.passed++;
      } catch (error) {
        console.log(`❌ ${test.name}`);
        console.log(`   Error: ${error.message}\n`);
        this.failed++;
      }
    }
    
    console.log(`\n📊 Test Results: ${this.passed} passed, ${this.failed} failed`);
    
    if (this.failed > 0) {
      process.exit(1);
    }
  }
}

const runner = new TestRunner();

// Test 1: Client initialization
runner.test('Client initialization with valid API key', () => {
  const client = new TrasorClient('trasor_live_test123');
  if (client.apiKey !== 'trasor_live_test123') {
    throw new Error('API key not set correctly');
  }
  if (client.baseUrl !== 'https://api.trasor.io') {
    throw new Error('Base URL not set correctly');
  }
  if (client.timeout !== 30000) {
    throw new Error('Timeout not set correctly');
  }
});

// Test 2: Client initialization with custom options
runner.test('Client initialization with custom options', () => {
  const client = new TrasorClient('trasor_live_test123', {
    baseUrl: 'https://custom.api.com',
    timeout: 60000,
    debug: true
  });
  if (client.baseUrl !== 'https://custom.api.com') {
    throw new Error('Custom base URL not set correctly');
  }
  if (client.timeout !== 60000) {
    throw new Error('Custom timeout not set correctly');
  }
  if (client.debug !== true) {
    throw new Error('Debug mode not set correctly');
  }
});

// Test 3: Invalid API key validation
runner.test('Invalid API key validation', () => {
  try {
    new TrasorClient('invalid_key');
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 4: Empty API key validation
runner.test('Empty API key validation', () => {
  try {
    new TrasorClient('');
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 5: Invalid base URL validation
runner.test('Invalid base URL validation', () => {
  try {
    new TrasorClient('trasor_live_test123', { baseUrl: 'invalid-url' });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 6: logEvent parameter validation - missing agentName
runner.test('logEvent parameter validation - missing agentName', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.logEvent({ action: 'test' });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 7: logEvent parameter validation - missing action
runner.test('logEvent parameter validation - missing action', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.logEvent({ agentName: 'test' });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 8: logEvent parameter validation - invalid inputs type
runner.test('logEvent parameter validation - invalid inputs type', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.logEvent({ 
      agentName: 'test', 
      action: 'test', 
      inputs: 'invalid' 
    });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 9: logEvent parameter validation - invalid workflowId type
runner.test('logEvent parameter validation - invalid workflowId type', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.logEvent({ 
      agentName: 'test', 
      action: 'test', 
      workflowId: 123 
    });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 10: getLogs parameter validation - invalid limit
runner.test('getLogs parameter validation - invalid limit', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.getLogs({ limit: 0 });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 11: getLogs parameter validation - invalid offset
runner.test('getLogs parameter validation - invalid offset', async () => {
  const client = new TrasorClient('trasor_live_test123');
  try {
    await client.getLogs({ offset: -1 });
    throw new Error('Should have thrown ValidationError');
  } catch (error) {
    if (!(error instanceof ValidationError)) {
      throw new Error('Should have thrown ValidationError');
    }
  }
});

// Test 12: Exception hierarchy
runner.test('Exception hierarchy', () => {
  const authError = new AuthenticationError('Auth failed');
  const validationError = new ValidationError('Validation failed');
  const apiError = new APIError('API failed');
  
  if (!(authError instanceof TrasorError)) {
    throw new Error('AuthenticationError should extend TrasorError');
  }
  
  if (!(validationError instanceof TrasorError)) {
    throw new Error('ValidationError should extend TrasorError');
  }
  
  if (!(apiError instanceof TrasorError)) {
    throw new Error('APIError should extend TrasorError');
  }
});

// Test 13: Base URL trailing slash handling
runner.test('Base URL trailing slash handling', () => {
  const client = new TrasorClient('trasor_live_test123', {
    baseUrl: 'https://api.example.com/'
  });
  if (client.baseUrl !== 'https://api.example.com') {
    throw new Error('Trailing slash not removed from base URL');
  }
});

// Test 14: Debug logging
runner.test('Debug logging setup', () => {
  // Test constructor debug option
  const client1 = new TrasorClient('trasor_live_test123', { debug: true });
  if (client1.debug !== true) {
    throw new Error('Debug mode not set from constructor');
  }
  
  // Test environment variable
  process.env.VERIFIK_DEBUG = 'true';
  const client2 = new TrasorClient('trasor_live_test123');
  if (client2.debug !== true) {
    throw new Error('Debug mode not set from environment variable');
  }
  
  // Cleanup
  delete process.env.VERIFIK_DEBUG;
});

// Test 15: Method existence
runner.test('All required methods exist', () => {
  const client = new TrasorClient('trasor_live_test123');
  
  const requiredMethods = ['logEvent', 'getLogs', 'verifyChain', 'getStats'];
  
  for (const method of requiredMethods) {
    if (typeof client[method] !== 'function') {
      throw new Error(`Method ${method} is not defined or not a function`);
    }
  }
});

// Test 16: Error class properties
runner.test('Error class properties', () => {
  const authError = new AuthenticationError('Test auth error');
  const apiError = new APIError('Test API error', 500);
  
  if (authError.statusCode !== 401) {
    throw new Error('AuthenticationError should have statusCode 401');
  }
  
  if (apiError.statusCode !== 500) {
    throw new Error('APIError should preserve custom statusCode');
  }
  
  if (authError.name !== 'AuthenticationError') {
    throw new Error('AuthenticationError should have correct name');
  }
  
  if (apiError.name !== 'APIError') {
    throw new Error('APIError should have correct name');
  }
});

// Run all tests
runner.run().catch(console.error);
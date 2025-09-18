import { ThreatFinding, ThreatSeverity, ThreatType } from './types';

// Simple test to verify ThreatFinding type construction
function testThreatFindingConstruction() {
  // Test basic construction
  const threat: ThreatFinding = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    type: 'prompt_injection',
    title: 'Potential prompt injection detected',
    severity: 'high',
    confidence: 0.85,
    timestamp: '2025-09-11T15:30:00Z'
  };

  // Verify required fields are set correctly
  if (threat.id !== '123e4567-e89b-12d3-a456-426614174000') {
    throw new Error('ID not set correctly');
  }
  if (threat.type !== 'prompt_injection') {
    throw new Error('Type not set correctly');
  }
  if (threat.severity !== 'high') {
    throw new Error('Severity not set correctly');
  }
  if (threat.confidence !== 0.85) {
    throw new Error('Confidence not set correctly');
  }

  console.log('✅ TypeScript ThreatFinding construction test passed');
}

// Test with all optional fields
function testThreatFindingWithOptionalFields() {
  const threat: ThreatFinding = {
    id: '456e7890-e12f-34g5-h678-901234567890',
    type: 'behavior_anomaly',
    title: 'Unusual agent behavior detected',
    description: 'Agent response pattern deviates from baseline',
    severity: 'critical',
    confidence: 0.95,
    agentId: 'agent_123',
    sessionId: 'session_456', 
    timestamp: '2025-09-11T15:30:00Z',
    ruleId: 'rule_789',
    evidence: { snippet: 'suspicious pattern', evidenceHash: 'abc123' },
    action: 'quarantine',
    meta: { additionalInfo: 'test data' }
  };

  // Verify optional fields work
  if (threat.description !== 'Agent response pattern deviates from baseline') {
    throw new Error('Optional description not set correctly');
  }
  if (threat.action !== 'quarantine') {
    throw new Error('Optional action not set correctly');
  }

  console.log('✅ TypeScript ThreatFinding with optional fields test passed');
}

// Test type constraints
function testTypeConstraints() {
  const severities: ThreatSeverity[] = ['low', 'medium', 'high', 'critical'];
  const types: ThreatType[] = ['prompt_injection', 'behavior_anomaly', 'policy_violation', 'drift', 'other'];
  
  if (severities.length !== 4) {
    throw new Error('Severity types not properly constrained');
  }
  if (types.length !== 5) {
    throw new Error('Threat types not properly constrained');
  }

  console.log('✅ TypeScript type constraints test passed');
}

// Run tests if in development/test environment
if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
  try {
    testThreatFindingConstruction();
    testThreatFindingWithOptionalFields();
    testTypeConstraints();
    console.log('🎉 All TypeScript ThreatFinding tests passed');
  } catch (error) {
    console.error('❌ TypeScript ThreatFinding test failed:', error);
    process.exit(1);
  }
}
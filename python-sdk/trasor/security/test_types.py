from datetime import datetime
from .types import ThreatFinding


def test_threat_finding_construction():
    """Test basic ThreatFinding construction with required fields only."""
    threat = ThreatFinding(
        id='123e4567-e89b-12d3-a456-426614174000',
        type='prompt_injection',
        title='Potential prompt injection detected',
        severity='high',
        confidence=0.85,
        timestamp='2025-09-11T15:30:00Z'
    )
    
    # Verify required fields are set correctly
    assert threat.id == '123e4567-e89b-12d3-a456-426614174000'
    assert threat.type == 'prompt_injection'
    assert threat.title == 'Potential prompt injection detected'
    assert threat.severity == 'high'
    assert threat.confidence == 0.85
    assert threat.timestamp == '2025-09-11T15:30:00Z'
    
    # Verify optional fields have default None values
    assert threat.description is None
    assert threat.agent_id is None
    assert threat.session_id is None
    assert threat.rule_id is None
    assert threat.evidence is None
    assert threat.action is None
    assert threat.meta is None


def test_threat_finding_with_optional_fields():
    """Test ThreatFinding construction with all optional fields."""
    evidence = {'snippet': 'suspicious pattern', 'evidenceHash': 'abc123'}
    meta = {'additionalInfo': 'test data'}
    
    threat = ThreatFinding(
        id='456e7890-e12f-34g5-h678-901234567890',
        type='behavior_anomaly',
        title='Unusual agent behavior detected',
        description='Agent response pattern deviates from baseline',
        severity='critical',
        confidence=0.95,
        agent_id='agent_123',
        session_id='session_456',
        timestamp='2025-09-11T15:30:00Z',
        rule_id='rule_789',
        evidence=evidence,
        action='quarantine',
        meta=meta
    )
    
    # Verify all fields are set correctly
    assert threat.description == 'Agent response pattern deviates from baseline'
    assert threat.agent_id == 'agent_123'
    assert threat.session_id == 'session_456'
    assert threat.rule_id == 'rule_789'
    assert threat.evidence == evidence
    assert threat.action == 'quarantine'
    assert threat.meta == meta


def test_threat_finding_dataclass_properties():
    """Test that ThreatFinding behaves as expected dataclass."""
    threat1 = ThreatFinding(
        id='123',
        type='drift',
        title='Test',
        severity='low',
        confidence=0.5,
        timestamp='2025-09-11T15:30:00Z'
    )
    
    threat2 = ThreatFinding(
        id='123',
        type='drift',
        title='Test',
        severity='low',
        confidence=0.5,
        timestamp='2025-09-11T15:30:00Z'
    )
    
    # Test dataclass equality
    assert threat1 == threat2
    
    # Test string representation works
    assert 'ThreatFinding(' in str(threat1)
    assert threat1.id in str(threat1)


if __name__ == '__main__':
    # Run tests if executed directly
    test_threat_finding_construction()
    test_threat_finding_with_optional_fields()
    test_threat_finding_dataclass_properties()
    print("🎉 All Python ThreatFinding tests passed")
from dataclasses import dataclass
from typing import Optional, Dict

@dataclass
class ThreatFinding:
    id: str
    type: str
    title: str
    severity: str
    confidence: float
    timestamp: str
    description: Optional[str] = None
    agent_id: Optional[str] = None
    session_id: Optional[str] = None
    rule_id: Optional[str] = None
    evidence: Optional[Dict] = None
    action: Optional[str] = None
    meta: Optional[Dict] = None
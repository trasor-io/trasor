export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ThreatType =
  | 'prompt_injection' | 'behavior_anomaly' | 'policy_violation' | 'drift' | 'other';

export interface ThreatFinding {
  id: string;                // uuid
  type: ThreatType;
  title: string;
  description?: string;
  severity: ThreatSeverity;
  confidence: number;        // 0-1
  agentId?: string;
  sessionId?: string;
  timestamp: string;         // ISO
  ruleId?: string;
  evidence?: { snippet?: string; evidenceHash?: string };
  action?: 'allow' | 'quarantine' | 'block' | 'notify';
  meta?: Record<string, unknown>;
}
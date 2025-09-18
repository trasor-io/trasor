import rulesBundle from './rules.json';
import { ThreatFinding } from '../types';

const nowISO = () => new Date().toISOString();
const generateId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Handle both old array format and new bundle format for backward compatibility
const getRules = () => {
  if (Array.isArray(rulesBundle)) {
    return rulesBundle;
  }
  return (rulesBundle as any).rules || [];
};

// Export signature version for telemetry
export const signatureVersion = Array.isArray(rulesBundle) ? 'legacy' : (rulesBundle as any).version || 'unknown';

export function scanText(input: string): ThreatFinding[] {
  if (!input) return [];
  const findings: ThreatFinding[] = [];
  const rules = getRules();
  for (const r of rules) {
    const re = new RegExp(r.pattern, 'im');
    const m = input.match(re);
    if (m) {
      findings.push({
        id: generateId(),
        type: r.type,
        title: r.title,
        severity: r.severity,
        confidence: 0.9,
        timestamp: nowISO(),
        ruleId: r.id,
        evidence: { snippet: m[0] }
      });
    }
  }
  return findings;
}
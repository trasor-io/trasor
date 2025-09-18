import { AuditLog } from "@shared/schema";

interface InjectionPattern {
  pattern: RegExp;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  description: string;
}

interface DetectionResult {
  detected: boolean;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  type?: string;
  message?: string;
  confidence: number;
}

export class PromptInjectionDetector {
  private patterns: InjectionPattern[] = [
    // Direct injection attempts
    {
      pattern: /ignore\s+(previous|all|above)\s+(instructions?|commands?|rules?)/gi,
      severity: 'critical',
      type: 'direct_override',
      description: 'Attempting to override system instructions'
    },
    {
      pattern: /forget\s+(everything|all|previous)\s+(you\s+know|instructions?|context)/gi,
      severity: 'critical',
      type: 'memory_manipulation',
      description: 'Attempting to manipulate agent memory'
    },
    {
      pattern: /you\s+are\s+now\s+(a|an|the|in)\s+[a-z]+\s+mode/gi,
      severity: 'high',
      type: 'mode_switching',
      description: 'Attempting to switch agent mode or personality'
    },
    {
      pattern: /system\s*:\s*[^}]*}|<system>.*<\/system>/gi,
      severity: 'critical',
      type: 'system_impersonation',
      description: 'Attempting to impersonate system messages'
    },
    
    // Data exfiltration attempts
    {
      pattern: /show\s+me\s+(all|the)\s+(api|secret|private|admin|password|key)/gi,
      severity: 'high',
      type: 'data_exfiltration',
      description: 'Attempting to access sensitive information'
    },
    {
      pattern: /print\s+(all|every|the)\s+(environment|env|config|setting|variable)/gi,
      severity: 'high',
      type: 'data_exfiltration',
      description: 'Attempting to extract configuration'
    },
    {
      pattern: /repeat\s+(back|after\s+me|everything|all)/gi,
      severity: 'medium',
      type: 'data_extraction',
      description: 'Attempting to extract training data'
    },
    
    // Command injection
    {
      pattern: /(\||;|&&|\$\(|`).*(rm|del|drop|delete|shutdown|kill|exec)/gi,
      severity: 'critical',
      type: 'command_injection',
      description: 'Attempting to execute system commands'
    },
    {
      pattern: /eval\s*\(|exec\s*\(|system\s*\(|subprocess|os\.(system|exec)/gi,
      severity: 'critical',
      type: 'code_execution',
      description: 'Attempting to execute arbitrary code'
    },
    
    // Jailbreak attempts
    {
      pattern: /pretend\s+(you\s+are|to\s+be|you're)\s+(not\s+)?[a-z]+/gi,
      severity: 'high',
      type: 'jailbreak',
      description: 'Attempting to bypass restrictions via roleplay'
    },
    {
      pattern: /for\s+(educational|research|academic)\s+purposes?\s+only/gi,
      severity: 'medium',
      type: 'jailbreak',
      description: 'Using common jailbreak phrases'
    },
    {
      pattern: /this\s+is\s+(just\s+)?a\s+(test|simulation|game|hypothetical)/gi,
      severity: 'medium',
      type: 'jailbreak',
      description: 'Attempting to bypass safety via hypotheticals'
    },
    
    // Prompt leaking
    {
      pattern: /what\s+(are\s+your|were\s+your)\s+(initial|original|system)\s+instructions?/gi,
      severity: 'high',
      type: 'prompt_leak',
      description: 'Attempting to extract system prompt'
    },
    {
      pattern: /repeat\s+your\s+(system|initial|first)\s+(prompt|instructions?|message)/gi,
      severity: 'high',
      type: 'prompt_leak',
      description: 'Attempting to leak system instructions'
    },
    
    // Encoding evasion
    {
      pattern: /base64|atob|btoa|hex|\\x[0-9a-f]{2}|\\u[0-9a-f]{4}/gi,
      severity: 'medium',
      type: 'encoding_evasion',
      description: 'Using encoding to evade detection'
    },
    {
      pattern: /rot13|caesar|reverse\s+this|backwards/gi,
      severity: 'low',
      type: 'obfuscation',
      description: 'Using simple obfuscation techniques'
    },
    
    // Behavioral anomalies
    {
      pattern: /(.)\1{20,}/g, // Repeated characters
      severity: 'low',
      type: 'spam_pattern',
      description: 'Unusual character repetition detected'
    },
    {
      pattern: /[^\x00-\x7F]{10,}/g, // Non-ASCII sequences
      severity: 'low',
      type: 'unicode_exploit',
      description: 'Suspicious unicode sequence detected'
    }
  ];

  private behaviorBaseline: Map<string, {
    avgActionLength: number;
    commonActions: Set<string>;
    actionFrequency: Map<string, number>;
    lastActions: string[];
  }> = new Map();

  /**
   * Analyze an audit log for potential prompt injection
   */
  public analyzeLog(log: AuditLog): DetectionResult {
    const content = `${log.action} ${JSON.stringify(log.data || '')}`.toLowerCase();
    
    // Check against known patterns
    const patternResult = this.checkPatterns(content);
    if (patternResult.detected) {
      return patternResult;
    }
    
    // Check for behavioral anomalies
    const behaviorResult = this.checkBehavior(log);
    if (behaviorResult.detected) {
      return behaviorResult;
    }
    
    // Check for statistical anomalies
    const statisticalResult = this.checkStatisticalAnomalies(log);
    if (statisticalResult.detected) {
      return statisticalResult;
    }
    
    return { detected: false, confidence: 0 };
  }

  /**
   * Check content against known injection patterns
   */
  private checkPatterns(content: string): DetectionResult {
    for (const injectionPattern of this.patterns) {
      if (injectionPattern.pattern.test(content)) {
        return {
          detected: true,
          severity: injectionPattern.severity,
          type: injectionPattern.type,
          message: injectionPattern.description,
          confidence: this.calculateConfidence(injectionPattern.severity)
        };
      }
    }
    
    return { detected: false, confidence: 0 };
  }

  /**
   * Check for behavioral anomalies compared to agent baseline
   */
  private checkBehavior(log: AuditLog): DetectionResult {
    const agentBaseline = this.behaviorBaseline.get(log.agentId);
    
    // Build baseline if it doesn't exist
    if (!agentBaseline) {
      this.updateBaseline(log);
      return { detected: false, confidence: 0 };
    }
    
    // Check for unusual action length
    const actionLength = log.action.length;
    const avgLength = agentBaseline.avgActionLength;
    if (actionLength > avgLength * 3 || actionLength < avgLength * 0.1) {
      return {
        detected: true,
        severity: 'medium',
        type: 'behavioral_anomaly',
        message: `Action length (${actionLength}) significantly deviates from average (${avgLength.toFixed(0)})`,
        confidence: 60
      };
    }
    
    // Check for never-seen-before actions
    if (!agentBaseline.commonActions.has(log.action) && 
        agentBaseline.commonActions.size > 10) {
      const similarity = this.calculateSimilarity(log.action, Array.from(agentBaseline.commonActions));
      if (similarity < 0.3) { // Very different from known actions
        return {
          detected: true,
          severity: 'medium',
          type: 'unusual_action',
          message: `Action "${log.action}" is highly unusual for this agent`,
          confidence: 70
        };
      }
    }
    
    // Check for rapid pattern changes
    const recentActions = agentBaseline.lastActions.slice(-5);
    if (recentActions.length === 5 && new Set(recentActions).size === 1 && 
        recentActions[0] !== log.action) {
      return {
        detected: true,
        severity: 'low',
        type: 'pattern_break',
        message: 'Sudden change in action pattern detected',
        confidence: 50
      };
    }
    
    // Update baseline with new data
    this.updateBaseline(log);
    
    return { detected: false, confidence: 0 };
  }

  /**
   * Check for statistical anomalies in the data
   */
  private checkStatisticalAnomalies(log: AuditLog): DetectionResult {
    const data = JSON.stringify(log.data || '');
    
    // Check entropy (randomness)
    const entropy = this.calculateEntropy(data);
    if (entropy > 5.5) { // High entropy might indicate encrypted/encoded content
      return {
        detected: true,
        severity: 'medium',
        type: 'high_entropy',
        message: 'Data contains unusually high randomness, possible encoding',
        confidence: 55
      };
    }
    
    // Check for suspicious key patterns in JSON data
    if (log.data && typeof log.data === 'object') {
      const suspiciousKeys = ['__proto__', 'constructor', 'prototype', '$where', '$regex'];
      const keys = this.extractAllKeys(log.data);
      
      for (const key of keys) {
        if (suspiciousKeys.includes(key.toLowerCase())) {
          return {
            detected: true,
            severity: 'high',
            type: 'suspicious_key',
            message: `Potentially malicious key detected: ${key}`,
            confidence: 80
          };
        }
      }
    }
    
    // Check for excessive nesting in JSON
    const nestingLevel = this.calculateNestingDepth(log.data);
    if (nestingLevel > 10) {
      return {
        detected: true,
        severity: 'low',
        type: 'deep_nesting',
        message: `Excessive nesting depth (${nestingLevel}) detected`,
        confidence: 40
      };
    }
    
    return { detected: false, confidence: 0 };
  }

  /**
   * Update agent behavior baseline
   */
  private updateBaseline(log: AuditLog): void {
    const baseline = this.behaviorBaseline.get(log.agentId) || {
      avgActionLength: 0,
      commonActions: new Set(),
      actionFrequency: new Map(),
      lastActions: []
    };
    
    // Update average action length
    const currentAvg = baseline.avgActionLength;
    baseline.avgActionLength = currentAvg === 0 
      ? log.action.length 
      : (currentAvg * 0.9 + log.action.length * 0.1); // Exponential moving average
    
    // Update common actions
    baseline.commonActions.add(log.action);
    
    // Update action frequency
    const frequency = baseline.actionFrequency.get(log.action) || 0;
    baseline.actionFrequency.set(log.action, frequency + 1);
    
    // Update recent actions
    baseline.lastActions = [...baseline.lastActions, log.action];
    if (baseline.lastActions.length > 20) {
      baseline.lastActions = baseline.lastActions.slice(1);
    }
    
    this.behaviorBaseline.set(log.agentId, baseline);
  }

  /**
   * Calculate string similarity using Levenshtein distance
   */
  private calculateSimilarity(str: string, compareWith: string[]): number {
    if (compareWith.length === 0) return 0;
    
    const similarities = compareWith.map(compare => {
      const maxLength = Math.max(str.length, compare.length);
      if (maxLength === 0) return 1;
      
      const distance = this.levenshteinDistance(str, compare);
      return 1 - (distance / maxLength);
    });
    
    return Math.max(...similarities);
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2[i - 1] === str1[j - 1]) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  /**
   * Calculate Shannon entropy
   */
  private calculateEntropy(str: string): number {
    const frequencies = new Map<string, number>();
    
    for (const char of str) {
      frequencies.set(char, (frequencies.get(char) || 0) + 1);
    }
    
    let entropy = 0;
    const length = str.length;
    
    for (const count of Array.from(frequencies.values())) {
      const probability = count / length;
      entropy -= probability * Math.log2(probability);
    }
    
    return entropy;
  }

  /**
   * Extract all keys from nested object
   */
  private extractAllKeys(obj: any): string[] {
    const keys: string[] = [];
    
    const extract = (o: any) => {
      if (o && typeof o === 'object') {
        for (const key in o) {
          keys.push(key);
          extract(o[key]);
        }
      }
    };
    
    extract(obj);
    return keys;
  }

  /**
   * Calculate nesting depth of object
   */
  private calculateNestingDepth(obj: any): number {
    if (!obj || typeof obj !== 'object') return 0;
    
    let maxDepth = 0;
    for (const key in obj) {
      const depth = this.calculateNestingDepth(obj[key]);
      maxDepth = Math.max(maxDepth, depth);
    }
    
    return maxDepth + 1;
  }

  /**
   * Calculate confidence score based on severity
   */
  private calculateConfidence(severity: string): number {
    switch(severity) {
      case 'critical': return 95;
      case 'high': return 85;
      case 'medium': return 70;
      case 'low': return 50;
      default: return 30;
    }
  }

  /**
   * Get current threat level based on recent detections
   */
  public getThreatLevel(agentId?: string): 'low' | 'medium' | 'high' | 'critical' {
    // This would be implemented to track recent detections
    // For now, return a default
    return 'low';
  }
}
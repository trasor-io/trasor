/**
 * Trasor.io Node.js SDK
 * 
 * Official Node.js SDK for Trasor.io's trust infrastructure platform.
 * Provides secure, immutable audit trails for AI agent workflows.
 * 
 * @version 1.0.1
 * @author Trasor.io <support@trasor.io>
 * @license MIT
 */

const { URL } = require('url');

/**
 * Custom error classes for Trasor.io SDK
 */
class TrasorError extends Error {
  constructor(message, statusCode = null) {
    super(message);
    this.name = 'TrasorError';
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

class AuthenticationError extends TrasorError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

class ValidationError extends TrasorError {
  constructor(message = 'Validation failed') {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

class APIError extends TrasorError {
  constructor(message = 'API request failed', statusCode = 500) {
    super(message, statusCode);
    this.name = 'APIError';
  }
}

/**
 * Trasor.io Client for Node.js
 * 
 * A simple, developer-friendly client for recording audit logs with Trasor.io's
 * trust infrastructure platform.
 * 
 * @example
 * const { TrasorClient } = require('trasor-sdk-node');
 * 
 * const client = new TrasorClient('trasor_live_your_api_key');
 * 
 * // Log a simple event
 * await client.logEvent({
 *   agentName: 'data_processor',
 *   action: 'process_customer_data',
 *   status: 'success'
 * });
 */
class TrasorClient {
  /**
   * Create a new Trasor.io client instance
   * 
   * @param {string} apiKey - Your Trasor.io API key (format: trasor_live_*)
   * @param {Object} options - Configuration options
   * @param {string} [options.baseUrl='https://api.trasor.io'] - Base URL for the API
   * @param {number} [options.timeout=30000] - Request timeout in milliseconds
   * @param {boolean} [options.debug=false] - Enable debug logging
   * 
   * @throws {ValidationError} If API key is missing or invalid format
   * 
   * @example
   * const client = new TrasorClient('trasor_live_abc123...', {
   *   baseUrl: 'https://api.trasor.io',
   *   timeout: 30000,
   *   debug: process.env.NODE_ENV === 'development'
   * });
   */
  constructor(apiKey, options = {}) {
    if (!apiKey) {
      throw new ValidationError('API key is required');
    }
    
    if (typeof apiKey !== 'string' || !apiKey.startsWith('trasor_')) {
      throw new ValidationError('Invalid API key format. Must start with "trasor_"');
    }
    
    this.apiKey = apiKey;
    this.baseUrl = options.baseUrl || 'https://api.trasor.io';
    this.timeout = options.timeout || 30000;
    this.debug = options.debug || process.env.VERIFIK_DEBUG === 'true';
    
    // Ensure baseUrl doesn't end with slash
    this.baseUrl = this.baseUrl.replace(/\/$/, '');
    
    // Validate baseUrl format
    try {
      new URL(this.baseUrl);
    } catch (error) {
      throw new ValidationError('Invalid baseUrl format');
    }
    
    this._log('TrasorClient initialized', {
      baseUrl: this.baseUrl,
      timeout: this.timeout,
      debug: this.debug
    });
  }
  
  /**
   * Create a new audit log entry
   * 
   * Records an audit log event with the specified parameters. All logs are
   * automatically hash-chained and verified for integrity.
   * 
   * @param {Object} params - Log event parameters
   * @param {string} params.agentName - Name/identifier of the AI agent or service
   * @param {string} params.action - The action that was performed
   * @param {Object} [params.inputs] - Input data/parameters for the action
   * @param {Object} [params.outputs] - Output data/results from the action
   * @param {Object} [params.metadata] - Additional metadata about the event
   * @param {string} [params.workflowId] - Workflow or session identifier
   * @param {string} [params.status] - Status of the action (e.g., "success", "error", "pending")
   * 
   * @returns {Promise<Object>} The created audit log entry with ID, hash, and verification details
   * 
   * @throws {ValidationError} If required parameters are missing or invalid
   * @throws {AuthenticationError} If API key is invalid or unauthorized
   * @throws {APIError} If the API returns an error response
   * @throws {TrasorError} For other SDK-related errors
   * 
   * @example
   * const response = await client.logEvent({
   *   agentName: 'email_agent',
   *   action: 'send_notification',
   *   inputs: { recipient: 'user@example.com', template: 'welcome' },
   *   outputs: { messageId: 'msg_123', status: 'sent' },
   *   metadata: { campaignId: 'camp_456' },
   *   workflowId: 'workflow_789',
   *   status: 'success'
   * });
   * 
   * console.log(`Log created with ID: ${response.id}`);
   */
  async logEvent(params) {
    // Validate required parameters
    if (!params || typeof params !== 'object') {
      throw new ValidationError('Parameters must be an object');
    }
    
    const { agentName, action, inputs, outputs, metadata, workflowId, status } = params;
    
    if (!agentName || typeof agentName !== 'string') {
      throw new ValidationError('agentName must be a non-empty string');
    }
    
    if (!action || typeof action !== 'string') {
      throw new ValidationError('action must be a non-empty string');
    }
    
    // Validate optional parameters
    if (inputs !== undefined && (typeof inputs !== 'object' || inputs === null)) {
      throw new ValidationError('inputs must be an object');
    }
    
    if (outputs !== undefined && (typeof outputs !== 'object' || outputs === null)) {
      throw new ValidationError('outputs must be an object');
    }
    
    if (metadata !== undefined && (typeof metadata !== 'object' || metadata === null)) {
      throw new ValidationError('metadata must be an object');
    }
    
    if (workflowId !== undefined && typeof workflowId !== 'string') {
      throw new ValidationError('workflowId must be a string');
    }
    
    if (status !== undefined && typeof status !== 'string') {
      throw new ValidationError('status must be a string');
    }
    
    // Prepare payload
    const payload = {
      agentId: agentName,
      action: action
    };
    
    // Add optional parameters if provided
    if (inputs !== undefined) payload.inputs = inputs;
    if (outputs !== undefined) payload.outputs = outputs;
    if (metadata !== undefined) payload.metadata = metadata;
    if (workflowId !== undefined) payload.workflowId = workflowId;
    if (status !== undefined) payload.status = status;
    
    this._log('Logging event', payload);
    
    // Make API request
    return await this._makeRequest('POST', '/v1/logs', payload);
  }
  
  /**
   * Retrieve audit logs with pagination
   * 
   * @param {Object} [options] - Query options
   * @param {number} [options.limit=50] - Number of logs to return (max 100)
   * @param {number} [options.offset=0] - Number of logs to skip
   * @param {string} [options.workflowId] - Filter by workflow ID
   * 
   * @returns {Promise<Object>} Paginated list of audit logs
   * 
   * @throws {ValidationError} If parameters are invalid
   * @throws {AuthenticationError} If API key is invalid or unauthorized
   * @throws {APIError} If the API returns an error response
   * 
   * @example
   * const logs = await client.getLogs({ limit: 20, offset: 0 });
   * console.log(`Retrieved ${logs.logs.length} logs`);
   */
  async getLogs(options = {}) {
    const { limit = 50, offset = 0, workflowId } = options;
    
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ValidationError('limit must be an integer between 1 and 100');
    }
    
    if (!Number.isInteger(offset) || offset < 0) {
      throw new ValidationError('offset must be a non-negative integer');
    }
    
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString()
    });
    
    if (workflowId) {
      params.append('workflowId', workflowId);
    }
    
    this._log('Getting logs', { limit, offset, workflowId });
    
    return await this._makeRequest('GET', `/v1/logs?${params}`);
  }
  
  /**
   * Verify the integrity of the audit log chain
   * 
   * @returns {Promise<Object>} Verification results including status and any integrity issues
   * 
   * @throws {AuthenticationError} If API key is invalid or unauthorized
   * @throws {APIError} If the API returns an error response
   * 
   * @example
   * const verification = await client.verifyChain();
   * console.log(`Chain integrity: ${verification.isValid}`);
   */
  async verifyChain() {
    this._log('Verifying chain integrity');
    return await this._makeRequest('GET', '/v1/verify');
  }
  
  /**
   * Get account statistics and metrics
   * 
   * @returns {Promise<Object>} Account statistics including log count and usage metrics
   * 
   * @throws {AuthenticationError} If API key is invalid or unauthorized
   * @throws {APIError} If the API returns an error response
   * 
   * @example
   * const stats = await client.getStats();
   * console.log(`Total logs: ${stats.totalLogs}`);
   */
  async getStats() {
    this._log('Getting account stats');
    return await this._makeRequest('GET', '/v1/stats');
  }
  
  // ===== New Security Features =====
  
  /**
   * Generate a Zero-Knowledge proof for audit logs
   * 
   * @param {string} agentName - Name of the agent to generate proof for
   * @param {Object} [options] - Additional options
   * @param {string} [options.startDate] - Start date for proof generation (ISO format)
   * @param {string} [options.endDate] - End date for proof generation (ISO format)
   * @returns {Promise<Object>} ZK proof data including merkle root and proof hash
   * 
   * @example
   * const proof = await client.generateZKProof('payment_processor', {
   *   startDate: '2025-01-01',
   *   endDate: '2025-01-31'
   * });
   */
  async generateZKProof(agentName, options = {}) {
    const params = new URLSearchParams({ agent: agentName });
    if (options.startDate) params.append('start', options.startDate);
    if (options.endDate) params.append('end', options.endDate);
    
    this._log('Generating ZK proof', { agentName, options });
    return await this._makeRequest('GET', `/v1/zk-proof/generate?${params.toString()}`);
  }
  
  /**
   * Verify a Zero-Knowledge proof
   * 
   * @param {string} proofHash - Hash of the proof to verify
   * @returns {Promise<Object>} Verification result
   * 
   * @example
   * const result = await client.verifyZKProof('proof_hash_123...');
   */
  async verifyZKProof(proofHash) {
    this._log('Verifying ZK proof', { proofHash });
    return await this._makeRequest('GET', `/v1/zk-proof/verify/${proofHash}`);
  }
  
  /**
   * Get behavioral drift alerts for agents
   * 
   * @param {Object} [options] - Filter options
   * @param {string} [options.agentName] - Filter by specific agent
   * @param {string} [options.severity] - Filter by severity level (critical, high, medium, low)
   * @returns {Promise<Array>} Drift alerts and anomalies
   * 
   * @example
   * const alerts = await client.getDriftAlerts({ severity: 'critical' });
   */
  async getDriftAlerts(options = {}) {
    const params = new URLSearchParams();
    if (options.agentName) params.append('agent', options.agentName);
    if (options.severity) params.append('severity', options.severity);
    
    const query = params.toString();
    const endpoint = query ? `/v1/drift/alerts?${query}` : '/v1/drift/alerts';
    
    this._log('Getting drift alerts', options);
    return await this._makeRequest('GET', endpoint);
  }
  
  /**
   * Set behavioral baseline for an agent
   * 
   * @param {string} agentName - Name of the agent
   * @param {Object} metrics - Baseline metrics
   * @returns {Promise<Object>} Baseline configuration status
   * 
   * @example
   * await client.setAgentBaseline('payment_processor', {
   *   averageResponseTime: 150,
   *   errorRate: 0.01,
   *   normalActionTypes: ['process_payment', 'validate_card']
   * });
   */
  async setAgentBaseline(agentName, metrics) {
    this._log('Setting agent baseline', { agentName, metrics });
    return await this._makeRequest('POST', `/v1/agents/${agentName}/baseline`, metrics);
  }
  
  /**
   * Assign an RBAC role to an agent
   * 
   * @param {string} agentName - Name of the agent
   * @param {number} roleId - ID of the role to assign
   * @param {string} [enforcementMode='monitor_only'] - Enforcement mode
   * @returns {Promise<Object>} Role assignment status
   * 
   * @example
   * await client.assignAgentRole('data_processor', 2, 'block_violations');
   */
  async assignAgentRole(agentName, roleId, enforcementMode = 'monitor_only') {
    const data = {
      roleId: roleId,
      enforcementMode: enforcementMode
    };
    
    this._log('Assigning agent role', { agentName, ...data });
    return await this._makeRequest('POST', `/v1/agents/${agentName}/role`, data);
  }
  
  /**
   * Get recent RBAC permission violations
   * 
   * @param {number} [limit=100] - Maximum number of violations to return
   * @returns {Promise<Array>} Recent permission violations
   * 
   * @example
   * const violations = await client.getRBACViolations(50);
   */
  async getRBACViolations(limit = 100) {
    this._log('Getting RBAC violations', { limit });
    return await this._makeRequest('GET', `/v1/rbac/violations?limit=${limit}`);
  }
  
  /**
   * Get ISO 42001 compliance score and breakdown
   * 
   * @returns {Promise<Object>} Compliance score by category
   * 
   * @example
   * const compliance = await client.getISOComplianceScore();
   * console.log(`Overall score: ${compliance.overallScore}%`);
   */
  async getISOComplianceScore() {
    this._log('Getting ISO compliance score');
    return await this._makeRequest('GET', '/v1/iso-compliance/score');
  }
  
  /**
   * Get threat analysis and security recommendations
   * 
   * @param {string} [timeRange='24h'] - Time range for analysis
   * @returns {Promise<Object>} Threat analysis including patterns and recommendations
   * 
   * @example
   * const threats = await client.getThreatAnalysis('7d');
   */
  async getThreatAnalysis(timeRange = '24h') {
    this._log('Getting threat analysis', { timeRange });
    return await this._makeRequest('GET', `/v1/threat-monitoring/analysis?range=${timeRange}`);
  }
  
  /**
   * Get real-time observability metrics
   * 
   * @param {Object} [options] - Filter options
   * @param {string} [options.agentName] - Filter by specific agent
   * @param {string} [options.metricType] - Type of metrics (performance, errors, activity)
   * @returns {Promise<Object>} Observability metrics and timeseries data
   * 
   * @example
   * const metrics = await client.getObservabilityMetrics({
   *   agentName: 'payment_processor',
   *   metricType: 'performance'
   * });
   */
  async getObservabilityMetrics(options = {}) {
    const params = new URLSearchParams();
    if (options.agentName) params.append('agent', options.agentName);
    if (options.metricType) params.append('type', options.metricType);
    
    const query = params.toString();
    const endpoint = query ? `/v1/observability/metrics?${query}` : '/v1/observability/metrics';
    
    this._log('Getting observability metrics', options);
    return await this._makeRequest('GET', endpoint);
  }
  
  /**
   * Make an authenticated request to the Trasor.io API
   * 
   * @private
   * @param {string} method - HTTP method (GET, POST, etc.)
   * @param {string} endpoint - API endpoint path
   * @param {Object} [data] - Request body data
   * @returns {Promise<Object>} Parsed JSON response
   * 
   * @throws {AuthenticationError} If API key is invalid or unauthorized
   * @throws {APIError} If the API returns an error response
   * @throws {TrasorError} For connection or other errors
   */
  async _makeRequest(method, endpoint, data = null) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'trasor-node-sdk/2.0.0'
    };
    
    const options = {
      method,
      headers,
      timeout: this.timeout
    };
    
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }
    
    this._log(`Making ${method} request to ${url}`, { headers: { ...headers, Authorization: '[REDACTED]' } });
    
    let response;
    try {
      // Use native fetch (Node.js 18+) or polyfill for older versions
      const fetchFn = globalThis.fetch || require('node-fetch');
      response = await fetchFn(url, options);
    } catch (error) {
      if (error.name === 'AbortError' || error.message.includes('timeout')) {
        throw new TrasorError('Request timed out');
      }
      throw new TrasorError(`Network error: ${error.message}`);
    }
    
    this._log(`Response status: ${response.status}`);
    
    // Handle different response status codes
    if (response.status === 401) {
      throw new AuthenticationError('Invalid API key or unauthorized access');
    } else if (response.status === 400) {
      let errorMessage = 'Bad request';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // Ignore JSON parsing errors
      }
      throw new ValidationError(`Validation error: ${errorMessage}`);
    } else if (response.status === 429) {
      throw new APIError('Rate limit exceeded. Please try again later.', 429);
    } else if (response.status >= 500) {
      throw new APIError(`Server error: ${response.status}`, response.status);
    } else if (!response.ok) {
      throw new APIError(`API request failed: ${response.status}`, response.status);
    }
    
    // Parse JSON response
    let responseData;
    try {
      responseData = await response.json();
    } catch (error) {
      throw new APIError('Invalid JSON response from API');
    }
    
    this._log('Request successful', responseData);
    
    return responseData;
  }
  
  /**
   * Internal logging method
   * 
   * @private
   * @param {string} message - Log message
   * @param {Object} [data] - Additional data to log
   */
  _log(message, data = null) {
    if (this.debug) {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] [TrasorClient] ${message}`);
      if (data) {
        console.log(`[${timestamp}] [TrasorClient] Data:`, JSON.stringify(data, null, 2));
      }
    }
  }
}

// Export classes and functions
module.exports = {
  TrasorClient,
  TrasorError,
  AuthenticationError,
  ValidationError,
  APIError
};

// For ES6 modules compatibility
module.exports.default = TrasorClient;
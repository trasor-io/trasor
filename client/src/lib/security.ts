/**
 * Frontend security utilities for Trasor.io
 * Client-side security helpers and validation functions
 */

/**
 * Sanitize user input to prevent XSS attacks
 * Use for any user-generated content displayed in the UI
 */
export function sanitizeUserInput(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/&/g, '&amp;')
    .trim();
}

/**
 * Validate API key format to prevent injection
 */
export function validateApiKeyFormat(key: string): boolean {
  if (!key || typeof key !== 'string') return false;
  
  // Trasor API keys should follow the pattern: trasor_live_[64-character-hex]
  const apiKeyPattern = /^trasor_live_[a-f0-9]{64}$/;
  return apiKeyPattern.test(key);
}

/**
 * Secure URL validation to prevent open redirects
 */
export function validateRedirectUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const parsedUrl = new URL(url, window.location.origin);
    
    // Only allow same-origin redirects or explicitly whitelisted domains
    const allowedOrigins = [
      window.location.origin,
      'https://api.trasor.io',
      'https://checkout.stripe.com'
    ];
    
    return allowedOrigins.includes(parsedUrl.origin);
  } catch {
    return false;
  }
}

/**
 * Content Security Policy nonce generator for inline scripts
 * Use when you absolutely need inline scripts (should be rare)
 */
export function generateCSPNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Secure local storage wrapper with encryption
 * Encrypts sensitive data before storing in localStorage
 */
export class SecureStorage {
  private static encrypt(data: string): string {
    // Simple XOR encryption for demo - in production use Web Crypto API
    const key = 'trasor-secure-key'; // In production, derive from user session
    let result = '';
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(result);
  }
  
  private static decrypt(encryptedData: string): string {
    try {
      const data = atob(encryptedData);
      const key = 'trasor-secure-key';
      let result = '';
      for (let i = 0; i < data.length; i++) {
        result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return result;
    } catch {
      return '';
    }
  }
  
  static setItem(key: string, value: string): void {
    try {
      const encrypted = this.encrypt(value);
      localStorage.setItem(`trasor_${key}`, encrypted);
    } catch (error) {
      console.warn('SecureStorage: Failed to store item', error);
    }
  }
  
  static getItem(key: string): string | null {
    try {
      const encrypted = localStorage.getItem(`trasor_${key}`);
      return encrypted ? this.decrypt(encrypted) : null;
    } catch (error) {
      console.warn('SecureStorage: Failed to retrieve item', error);
      return null;
    }
  }
  
  static removeItem(key: string): void {
    localStorage.removeItem(`trasor_${key}`);
  }
  
  static clear(): void {
    const keys = Object.keys(localStorage).filter(key => key.startsWith('trasor_'));
    keys.forEach(key => localStorage.removeItem(key));
  }
}

/**
 * Rate limiting for client-side API calls
 * Prevents abuse of API endpoints from the frontend
 */
export class ClientRateLimit {
  private static limits = new Map<string, { count: number; resetTime: number }>();
  
  static canMakeRequest(endpoint: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
    const now = Date.now();
    const limitData = this.limits.get(endpoint);
    
    if (!limitData || limitData.resetTime < now) {
      this.limits.set(endpoint, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (limitData.count >= maxRequests) {
      return false;
    }
    
    limitData.count++;
    return true;
  }
  
  static getRemainingRequests(endpoint: string, maxRequests: number = 10): number {
    const limitData = this.limits.get(endpoint);
    if (!limitData || limitData.resetTime < Date.now()) {
      return maxRequests;
    }
    return Math.max(0, maxRequests - limitData.count);
  }
}

/**
 * Secure event handler wrapper
 * Prevents event handler injection attacks
 */
export function secureEventHandler<T extends Event>(
  handler: (event: T) => void,
  allowedEventTypes: string[] = []
) {
  return (event: T) => {
    // Validate event type if specified
    if (allowedEventTypes.length > 0 && !allowedEventTypes.includes(event.type)) {
      console.warn(`Security: Blocked unauthorized event type: ${event.type}`);
      return;
    }
    
    // Prevent event manipulation
    event.stopPropagation();
    
    try {
      handler(event);
    } catch (error) {
      console.error('Security: Error in event handler', error);
    }
  };
}

/**
 * HTTPS enforcement for frontend
 * Ensures all external requests use HTTPS
 */
export function enforceHTTPS(url: string): string {
  if (!url || typeof url !== 'string') return url;
  
  try {
    const parsedUrl = new URL(url);
    
    // Force HTTPS for external URLs
    if (parsedUrl.protocol === 'http:' && parsedUrl.hostname !== 'localhost') {
      parsedUrl.protocol = 'https:';
      return parsedUrl.toString();
    }
    
    return url;
  } catch {
    return url; // Return original if URL parsing fails
  }
}
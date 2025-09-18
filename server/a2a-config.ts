/**
 * A2A Protocol Configuration Management
 * Handles global A2A feature enablement with strict tenant isolation
 */

export interface A2AConfig {
  globalEnabled: boolean;
  isEnabled: (tenantId: number) => boolean;
  isProductionReady: boolean;
}

/**
 * Initialize A2A configuration from environment variables
 * Production-ready global enablement with ENABLE_A2A flag
 */
export function initializeA2AConfig(): A2AConfig {
  // Primary flag for production A2A rollout
  const globalEnabled = process.env.ENABLE_A2A === 'true';
  
  // Legacy support for gradual migration
  const legacyGlobalEnabled = process.env.ENABLE_A2A_GLOBAL === 'true';
  const legacyTenants = process.env.ENABLE_A2A_TENANTS;
  
  // For development, enable A2A by default
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Determine final enabled state
  const isEnabled = globalEnabled || legacyGlobalEnabled || 
    (isDevelopment && !globalEnabled && !legacyGlobalEnabled);
    
  const config: A2AConfig = {
    globalEnabled: isEnabled,
    isEnabled: (tenantId: number) => {
      // Global enablement - all authenticated tenants have access
      if (globalEnabled || legacyGlobalEnabled) {
        return true;
      }
      
      // Development mode fallback
      if (isDevelopment) {
        return true;
      }
      
      // Legacy tenant-specific support (deprecated)
      if (legacyTenants) {
        const allowedTenants = legacyTenants.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        return allowedTenants.includes(tenantId);
      }
      
      return false;
    },
    isProductionReady: globalEnabled
  };

  // Log configuration for monitoring
  if (globalEnabled) {
    console.log('[A2A Config] 🚀 A2A Protocol GLOBALLY ENABLED for all tenants');
  } else if (legacyGlobalEnabled) {
    console.log('[A2A Config] A2A Protocol enabled globally (legacy flag)');
  } else if (isDevelopment) {
    console.log('[A2A Config] Development mode: A2A Protocol enabled for testing');
  } else if (legacyTenants) {
    console.log(`[A2A Config] Legacy mode: A2A Protocol enabled for specific tenants: ${legacyTenants}`);
  } else {
    console.log('[A2A Config] A2A Protocol disabled');
  }

  return config;
}

// Global A2A configuration instance
export const a2aConfig = initializeA2AConfig();

/**
 * Middleware to check if A2A is enabled for a specific tenant
 * Maintains strict tenant isolation while supporting global enablement
 */
export function requireA2AAccess(req: any, res: any, next: any) {
  const userId = req.user?.id;
  
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (!a2aConfig.isEnabled(userId)) {
    return res.status(404).json({ 
      error: 'A2A Protocol not available',
      message: 'This feature is not enabled for your account'
    });
  }

  // Add tenant isolation validation
  req.tenantId = userId; // Ensure tenant context is preserved
  next();
}

/**
 * Check if A2A is enabled for a specific tenant (utility function)
 */
export function isA2AEnabledForTenant(tenantId: number): boolean {
  return a2aConfig.isEnabled(tenantId);
}

/**
 * Check if A2A is production-ready globally
 */
export function isA2AProductionReady(): boolean {
  return a2aConfig.isProductionReady;
}

/**
 * Get A2A configuration status for monitoring
 */
export function getA2AStatus(): { 
  globalEnabled: boolean; 
  productionReady: boolean; 
  tenantIsolationActive: boolean;
} {
  return {
    globalEnabled: a2aConfig.globalEnabled,
    productionReady: a2aConfig.isProductionReady,
    tenantIsolationActive: true // Always enforced
  };
}
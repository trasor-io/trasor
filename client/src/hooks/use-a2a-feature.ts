import { useState, useEffect } from 'react';

/**
 * Hook to check if A2A Protocol is enabled for the current tenant
 * Makes a tenant-specific request to check feature availability
 */
export function useA2AFeature() {
  const [isA2AEnabled, setIsA2AEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkA2AFeature = async () => {
      try {
        // Check A2A feature availability using the dedicated endpoint
        const response = await fetch('/v1/user/a2a-access', {
          method: 'GET',
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          setIsA2AEnabled(data.hasAccess === true);
        } else {
          // If endpoint fails, assume no access for safety
          setIsA2AEnabled(false);
        }
      } catch (error) {
        // Network errors or other issues - assume disabled for safety
        setIsA2AEnabled(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkA2AFeature();
  }, []);

  return { isA2AEnabled, isLoading };
}
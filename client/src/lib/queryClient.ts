import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { enforceHTTPS, ClientRateLimit } from './security';

// All routes now go through local server to bypass CORS
function getFullUrl(url: string): string {
  if (!url.startsWith('/')) {
    return url;
  }
  
  // Security: Rate limiting check for API calls
  if (!ClientRateLimit.canMakeRequest(url, 50, 60000)) {
    throw new Error('Rate limit exceeded. Please wait before making more requests.');
  }
  
  // All routes go through local server
  const secureUrl = enforceHTTPS(url);
  console.log(`Route detected: ${url} -> ${secureUrl} (via local server)`);
  return secureUrl;
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    const error = new Error(`${res.status}: ${text}`);
    // Mark network errors to prevent them from showing in error overlay
    (error as any).isNetworkError = true;
    throw error;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const fullUrl = getFullUrl(url);
  try {
    const res = await fetch(fullUrl, {
      method,
      headers: {
        ...(data ? { "Content-Type": "application/json" } : {}),
        'X-Requested-With': 'XMLHttpRequest', // Security: CSRF protection
        'Cache-Control': 'no-cache'
      },
      body: data ? JSON.stringify(data) : undefined,
      credentials: "same-origin", // Security: Prevent CSRF
    });

    await throwIfResNotOk(res);
    return res;
  } catch (error) {
    // Mark network errors to prevent runtime error overlay
    (error as any).isNetworkError = true;
    throw error;
  }
}

export async function authenticatedApiRequest(
  method: string,
  url: string,
  apiKey: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = {
    "Authorization": `Bearer ${apiKey}`,
  };
  
  if (data) {
    headers["Content-Type"] = "application/json";
  }

  const fullUrl = getFullUrl(url);
  try {
    const res = await fetch(fullUrl, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    await throwIfResNotOk(res);
    return res;
  } catch (error) {
    // Mark network errors to prevent runtime error overlay
    (error as any).isNetworkError = true;
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const url = queryKey.join("/") as string;
    const fullUrl = getFullUrl(url);
    
    try {
      const res = await fetch(fullUrl, {
        credentials: "same-origin", // Security: Prevent CSRF
      });

      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        return null;
      }

      await throwIfResNotOk(res);
      
      // Enhanced JSON parsing with error handling for A2A responses
      const text = await res.text();
      try {
        if (!text || text.trim() === '') {
          console.warn(`Empty response for ${url}`);
          return [];
        }
        
        const parsed = JSON.parse(text);
        return parsed;
      } catch (jsonError) {
        console.error(`JSON parse error for ${url}:`, jsonError);
        console.error(`Response text that failed to parse (first 200 chars):`, text?.substring(0, 200));
        throw new Error(`Failed to parse JSON response from ${url}: ${jsonError}`);
      }
    } catch (error) {
      console.error(`Query failed for ${url}:`, error);
      throw error;
    }
  };



const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});

export { queryClient };

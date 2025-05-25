import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest<T = any>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    method: options?.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    },
    body: options?.body,
    credentials: "include",
    ...options
  });

  await throwIfResNotOk(res);
  
  // Handle different response types safely
  try {
    return await res.json();
  } catch (error) {
    console.error("Error parsing JSON response:", error);
    // If JSON parsing fails, return the original response
    return res as any;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    
    // Handle response parsing safely
    try {
      return await res.json();
    } catch (error) {
      console.error("Error parsing JSON in query function:", error);
      return null;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: 15000, // Refetch every 15 seconds
      refetchOnWindowFocus: true, // Refetch when window gets focus
      refetchOnMount: true, // Refetch when component mounts
      refetchOnReconnect: true, // Refetch when reconnecting
      staleTime: 10000, // Data becomes stale after 10 seconds
      retry: 1, // Retry failed requests once
      retryDelay: 1000, // Wait 1 second between retries
    },
    mutations: {
      retry: 1, // Retry failed mutations once
    },
  },
});

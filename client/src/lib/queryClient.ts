import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export const apiRequest = async (method: string, url: string, data?: any): Promise<Response> => {
  try {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    // Ensure we return a proper Response object
    if (!response || typeof response.json !== 'function') {
      throw new Error('Invalid response from server');
    }

    return response;
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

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
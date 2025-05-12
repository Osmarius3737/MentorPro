import { useQuery, useQueryClient, QueryClient } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { useEffect, useState, useCallback } from "react";
import { redirectToLogin, checkAuthentication } from "@/lib/utils";

// Create refetch trigger outside of hook for global access
let globalRefetchTrigger = 0;
const globalRefetch = () => {
  globalRefetchTrigger++;
};

// Set up a global fetch interceptor to handle 401 responses
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  window.fetch = async function(input, init) {
    const response = await originalFetch(input, init);
    if (response.status === 401 && input !== '/api/auth/user') {
      console.log('Got 401, triggering auth refetch');
      globalRefetch();
    }
    return response;
  };
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [triggerRefetch, setTriggerRefetch] = useState(globalRefetchTrigger);
  
  // Update local trigger when global trigger changes
  useEffect(() => {
    const interval = setInterval(() => {
      if (globalRefetchTrigger !== triggerRefetch) {
        setTriggerRefetch(globalRefetchTrigger);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [triggerRefetch]);

  const { 
    data: user, 
    isLoading, 
    error,
    refetch,
    isError
  } = useQuery<User>({
    queryKey: ["/api/auth/user", triggerRefetch],
    retry: 1,
    staleTime: 1000 * 30, // 30 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });

  // Periodically check the session status
  useEffect(() => {
    const interval = setInterval(async () => {
      const authenticated = await checkAuthentication();
      if (!authenticated && !!user) {
        // If we think we're authenticated but the server says no, refetch
        console.log('Session check failed, invalidating auth');
        queryClient.invalidateQueries({queryKey: ["/api/auth/user"]});
      }
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [queryClient, user]);

  // Add a listener for storage events to detect login/logout across tabs
  useEffect(() => {
    const handleStorageChange = () => {
      // Refetch auth state when storage changes
      refetch();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refetch]);

  const login = useCallback(() => {
    // Store current URL to redirect back after login
    redirectToLogin();
  }, []);

  const logout = useCallback(() => {
    // Clear any cached user data
    queryClient.invalidateQueries({queryKey: ["/api/auth/user"]});
    window.location.href = '/api/logout';
  }, [queryClient]);

  return {
    user,
    isLoading,
    error,
    isError,
    isAuthenticated: !!user,
    login,
    logout,
    refetch
  };
}
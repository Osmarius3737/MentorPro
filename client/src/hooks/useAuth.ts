import { useQuery, useQueryClient } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { useEffect, useCallback, useState } from "react";
import { redirectToLogin, checkAuthentication } from "@/lib/utils";

// For global state updates across components
const AUTH_STATE_EVENT = "auth-state-changed";

// Function to trigger auth state refresh across components
export function notifyAuthStateChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_STATE_EVENT));
  }
}

// Setup global fetch interceptor to detect auth issues
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  window.fetch = async function(input: RequestInfo | URL, init?: RequestInit) {
    const response = await originalFetch(input, init);
    
    // If we get a 401, notify all components that auth state may have changed
    if (response.status === 401 && String(input) !== '/api/auth/user') {
      console.log('Auth error detected, notifying components');
      notifyAuthStateChanged();
    }
    return response;
  };
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [forceRefresh, setForceRefresh] = useState(0);
  
  // Listen for auth state change events
  useEffect(() => {
    const handleAuthChange = () => {
      console.log('Auth state change detected, refreshing');
      setForceRefresh(prev => prev + 1);
    };
    
    window.addEventListener(AUTH_STATE_EVENT, handleAuthChange);
    return () => window.removeEventListener(AUTH_STATE_EVENT, handleAuthChange);
  }, []);

  // Main auth query with optimistic updates
  const { 
    data: user, 
    isLoading, 
    error,
    refetch,
    isError
  } = useQuery<User>({
    queryKey: ["/api/auth/user", forceRefresh],
    staleTime: 5000, // 5 seconds,
    gcTime: 1000 * 60 * 5, // Keep in cache for 5 minutes
    retryDelay: 1000,
  });

  // Periodically validate authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authenticated = await checkAuthentication();
        if (!authenticated && !!user) {
          console.log('Auth validation failed, refreshing');
          queryClient.invalidateQueries({queryKey: ["/api/auth/user"]});
        }
      } catch (e) {
        console.error('Error checking authentication:', e);
      }
    };
    
    // Check immediately on mount
    checkAuth();
    
    // Then check periodically
    const interval = setInterval(checkAuth, 10000); // Every 10 seconds
    return () => clearInterval(interval);
  }, [queryClient, user]);

  // Handle navigation events
  useEffect(() => {
    const handleNavigation = () => {
      console.log('Page navigation detected, refreshing auth');
      refetch();
    };
    
    // Listen for history changes
    window.addEventListener('popstate', handleNavigation);
    
    return () => window.removeEventListener('popstate', handleNavigation);
  }, [refetch]);

  // Login redirect
  const login = useCallback(() => {
    console.log('Redirecting to login');
    redirectToLogin();
  }, []);

  // Logout helper
  const logout = useCallback(() => {
    console.log('Logging out');
    queryClient.invalidateQueries({queryKey: ["/api/auth/user"]});
    window.location.href = '/api/logout';
  }, [queryClient]);

  // Force refresh from outside components
  const refreshAuth = useCallback(() => {
    console.log('Manually refreshing auth');
    refetch();
  }, [refetch]);

  return {
    user,
    isLoading,
    error,
    isError,
    isAuthenticated: !!user,
    login,
    logout,
    refetch: refreshAuth
  };
}
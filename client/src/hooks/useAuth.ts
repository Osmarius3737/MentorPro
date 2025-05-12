import { useQuery, useQueryClient } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { useEffect } from "react";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { 
    data: user, 
    isLoading, 
    error,
    refetch,
    isError
  } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: 1,
    staleTime: 1000 * 60, // 1 minute
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });

  // Add a listener for storage events to detect login/logout across tabs
  useEffect(() => {
    const handleStorageChange = () => {
      // Refetch auth state when storage changes
      refetch();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refetch]);

  const login = () => {
    // Store current URL to redirect back after login
    const returnUrl = window.location.pathname;
    localStorage.setItem('redirectAfterLogin', returnUrl);
    window.location.href = `/api/login?returnTo=${encodeURIComponent(returnUrl)}`;
  };

  const logout = () => {
    // Clear any cached user data
    queryClient.invalidateQueries({queryKey: ["/api/auth/user"]});
    window.location.href = '/api/logout';
  };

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
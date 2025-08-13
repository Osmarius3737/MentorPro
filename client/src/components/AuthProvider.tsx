
import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User } from '@shared/schema-simple';
import { getQueryFn } from '@/lib/queryClient';
import { useLocation } from 'wouter';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginMutation: any;
  logoutMutation: any;
  registerMutation: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STATE_KEY = 'auth-state';
const AUTH_LAST_CHECKED_KEY = 'auth-last-checked';

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Custom hook for login mutation
function useLoginMutation() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Login failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Clear all cached user data to ensure fresh data is fetched
      queryClient.removeQueries({ queryKey: ['/api/user'] });
      
      // Update the user query cache with the fresh user data from login
      queryClient.setQueryData(['/api/user'], data);
      
      // Store auth state
      localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
      localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
      
      // Redirect to dashboard or saved path
      const redirectPath = localStorage.getItem('redirectAfterLogin') || '/dashboard';
      localStorage.removeItem('redirectAfterLogin');
      setLocation(redirectPath);
    },
    onError: (error) => {
      console.error('Login error:', error);
      // Clear any stale auth state
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
    },
  });
}

// Custom hook for logout mutation
function useLogoutMutation() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Logout failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Clear all user-related cache data completely
      queryClient.removeQueries({ queryKey: ['/api/user'] });
      queryClient.clear(); // Clear all cached data to ensure fresh start
      
      // Clear auth state
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
      
      // Redirect to home
      setLocation('/');
    },
    onError: (error) => {
      console.error('Logout error:', error);
      // Even if logout fails on server, clear all local state
      queryClient.removeQueries({ queryKey: ['/api/user'] });
      queryClient.clear(); // Clear all cached data
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
      setLocation('/');
    },
  });
}

// Custom hook for register mutation
function useRegisterMutation() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  return useMutation({
    mutationFn: async (userData: { 
      email: string; 
      password: string; 
      firstName: string; 
      lastName: string; 
    }) => {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Registration failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Update the user query cache with the new user data
      queryClient.setQueryData(['/api/user'], data);
      
      // Store auth state
      localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
      localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
      
      // Redirect to dashboard
      setLocation('/dashboard');
    },
    onError: (error) => {
      console.error('Registration error:', error);
      // Clear any stale auth state
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
    },
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  
  // Load user data from API
  const { 
    data: user = null,
    isLoading = false,
    error,
  } = useQuery<User | null>({
    queryKey: ['/api/user'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
    retry: false,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 60000, // refetch every minute
    staleTime: 0, // Always fetch fresh data to ensure avatar changes are reflected
    cacheTime: 0, // Don't cache user data to ensure fresh profile information
  });
  
  // Setup auth mutations
  const loginMutation = useLoginMutation();
  const logoutMutation = useLogoutMutation();
  const registerMutation = useRegisterMutation();
  
  // Setup cross-tab auth sync
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === AUTH_STATE_KEY || e.key === AUTH_LAST_CHECKED_KEY) {
        // Reload auth data if another tab changes auth status
        queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [queryClient]);
  
  // Update auth state in localStorage when user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
      localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
    } else if (user === null && !isLoading) {
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
    }
  }, [user, isLoading]);
  
  // Context value with safe defaults
  const value: AuthContextType = {
    user: user || null,
    isLoading: isLoading || false,
    isAuthenticated: !!user,
    loginMutation,
    logoutMutation,
    registerMutation,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

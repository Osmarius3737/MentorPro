import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { User, LoginData, RegisterData } from '@shared/schema';
import { queryClient, apiRequest, getQueryFn } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

// Auth context for global state management
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginMutation: ReturnType<typeof useLoginMutation>;
  logoutMutation: ReturnType<typeof useLogoutMutation>;
  registerMutation: ReturnType<typeof useRegisterMutation>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session status tracking
const AUTH_STATE_KEY = 'auth_state';
const AUTH_LAST_CHECKED_KEY = 'auth_last_checked';

// Mutation hooks
function useLoginMutation() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest('POST', '/api/login', credentials);
      return await res.json();
    },
    onSuccess: (user: User) => {
      // Store auth state in localStorage for cross-tab sync
      localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
      localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
      
      // Update the cache with the user data
      queryClient.setQueryData(['/api/auth/user'], user);
      
      // Invalidate any queries that might be affected by login
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: 'Login successful',
        description: `Welcome ${user.firstName || 'back'}!`,
      });

      // Handle redirect if there's a stored path
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        localStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectPath;
      }
    },
    onError: (error: Error) => {
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
      
      toast({
        title: 'Login failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

function useRegisterMutation() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (userData: RegisterData) => {
      const res = await apiRequest('POST', '/api/register', userData);
      return await res.json();
    },
    onSuccess: (user: User) => {
      // Store auth state in localStorage for cross-tab sync
      localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
      localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
      
      // Update the cache with the user data
      queryClient.setQueryData(['/api/auth/user'], user);
      
      // Invalidate any queries that might be affected by registration
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: 'Registration successful',
        description: `Welcome to Mentor, ${user.firstName}!`,
      });
    },
    onError: (error: Error) => {
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
      
      toast({
        title: 'Registration failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

function useLogoutMutation() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/logout');
    },
    onSuccess: () => {
      // Clear auth state from localStorage
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
      localStorage.removeItem('redirectAfterLogin');
      
      // Clear user data from cache
      queryClient.setQueryData(['/api/auth/user'], null);
      
      // Invalidate any queries that might be affected by logout
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: 'Logged out',
        description: 'You have been successfully logged out',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Logout failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Load user data from API
  const { 
    data: user,
    isLoading,
  } = useQuery<User | null>({
    queryKey: ['/api/auth/user'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
    retry: false,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 60000, // refetch every minute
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
        queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  // Context value
  const value: AuthContextType = {
    user: user || null,
    isLoading,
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

// Hook for easy context access
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
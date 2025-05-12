import { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { User } from '@shared/schema';

// Auth context for global state management
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session status tracking
const AUTH_STATE_KEY = 'auth_state';
const AUTH_LAST_CHECKED_KEY = 'auth_last_checked';
const SESSION_TIMEOUT_THRESHOLD = 15 * 60 * 1000; // 15 minutes

// Enhanced user fetching with better error handling
async function fetchUser(): Promise<User | null> {
  try {
    // Add cache-busting param to prevent browser caching
    const cacheBuster = Date.now();
    const response = await fetch(`/api/auth/user?_=${cacheBuster}`, {
      credentials: 'include',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    
    if (response.ok) {
      const user = await response.json();
      return user;
    }
    
    if (response.status === 401) {
      console.log('User not authenticated');
      return null;
    }
    
    // Handle other errors
    console.error(`API error: ${response.status} ${response.statusText}`);
    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Load initial authentication state from localStorage
  useEffect(() => {
    const authState = localStorage.getItem(AUTH_STATE_KEY);
    const lastChecked = Number(localStorage.getItem(AUTH_LAST_CHECKED_KEY) || '0');
    const now = Date.now();
    
    // If we have a recent check and it says we're authenticated, assume we're logged in
    // while we fetch the latest user data
    if (authState === 'authenticated' && (now - lastChecked) < SESSION_TIMEOUT_THRESHOLD) {
      setIsLoading(true);
    } else {
      // Otherwise, start with a clean slate
      localStorage.removeItem(AUTH_STATE_KEY);
      localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
    }
  }, []);
  
  // Main auth refresh function - make it useCallback so it can be used in dependencies
  const refreshAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const fetchedUser = await fetchUser();
      
      if (fetchedUser) {
        setUser(fetchedUser);
        localStorage.setItem(AUTH_STATE_KEY, 'authenticated');
        localStorage.setItem(AUTH_LAST_CHECKED_KEY, Date.now().toString());
        console.log('User authenticated:', fetchedUser.id);
      } else {
        setUser(null);
        localStorage.removeItem(AUTH_STATE_KEY);
        localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
        console.log('User not authenticated after refresh');
      }
    } catch (error) {
      console.error('Auth refresh error:', error);
      setUser(null);
      localStorage.removeItem(AUTH_STATE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  // Initial load and regular refresh
  useEffect(() => {
    // Immediately refresh
    refreshAuth();
    
    // Set up periodic refresh
    const interval = setInterval(() => {
      refreshAuth();
    }, 60000); // every minute
    
    // Refresh on visibility change (tab focus)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('Tab became visible, refreshing auth');
        refreshAuth();
      }
    };
    
    // Refresh on storage changes (cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === AUTH_STATE_KEY || e.key === AUTH_LAST_CHECKED_KEY) {
        console.log('Auth state changed in another tab, refreshing');
        refreshAuth();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshAuth]);
  
  // Refresh on navigation events
  useEffect(() => {
    const handleNavigation = () => {
      console.log('Page navigation detected, refreshing auth');
      refreshAuth();
    };
    
    window.addEventListener('popstate', handleNavigation);
    
    return () => {
      window.removeEventListener('popstate', handleNavigation);
    };
  }, [refreshAuth]);
  
  // Login function with redirect support
  const login = useCallback(() => {
    const currentPath = window.location.pathname;
    // Use a standardized key for storing the redirect path
    localStorage.setItem('redirectAfterLogin', currentPath);
    console.log(`Starting login process, will redirect back to ${currentPath}`);
    window.location.href = `/api/login?returnTo=${encodeURIComponent(currentPath)}`;
  }, []);
  
  // Clean logout
  const logout = useCallback(() => {
    console.log('Logging out');
    // Clear all auth-related storage
    localStorage.removeItem(AUTH_STATE_KEY);
    localStorage.removeItem(AUTH_LAST_CHECKED_KEY);
    localStorage.removeItem('redirectAfterLogin');
    // Redirect to logout endpoint
    window.location.href = '/api/logout';
  }, []);
  
  // Context value
  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshAuth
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
import { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User } from '@shared/schema';

// Simple Auth context for global state
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Direct API calls
async function fetchUser(): Promise<User | null> {
  try {
    const response = await fetch('/api/auth/user', {
      credentials: 'include',
    });
    
    if (!response.ok) {
      if (response.status === 401) return null;
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const refreshAuth = async () => {
    try {
      setIsLoading(true);
      const fetchedUser = await fetchUser();
      setUser(fetchedUser);
      
      // Store auth state in localStorage for cross-tab sync
      if (fetchedUser) {
        localStorage.setItem('auth_state', 'authenticated');
      } else {
        localStorage.removeItem('auth_state');
      }
    } catch (error) {
      console.error('Auth refresh error:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Initial load
  useEffect(() => {
    refreshAuth();
    
    // Check for auth state changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_state') {
        refreshAuth();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Regular refresh
    const interval = setInterval(() => {
      refreshAuth();
    }, 30000); // Every 30 seconds
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);
  
  // Navigation event
  useEffect(() => {
    const handleNavigation = () => {
      refreshAuth();
    };
    
    window.addEventListener('popstate', handleNavigation);
    
    return () => {
      window.removeEventListener('popstate', handleNavigation);
    };
  }, []);
  
  // Login/logout functions
  const login = () => {
    const currentUrl = encodeURIComponent(window.location.pathname);
    window.location.href = `/api/login?returnTo=${currentUrl}`;
  };
  
  const logout = () => {
    localStorage.removeItem('auth_state');
    window.location.href = '/api/logout';
  };
  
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

// Hook for easy access
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
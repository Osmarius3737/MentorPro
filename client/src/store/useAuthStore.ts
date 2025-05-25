import { create } from 'zustand';
import { User } from '@/types';
import { apiRequest } from '@/lib/queryClient';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (username: string, email: string, password: string, displayName: string) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  
  register: async (username, email, password, displayName) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiRequest('POST', '/api/users/register', {
        username,
        email,
        password,
        displayName,
      });
      
      const user = await response.json();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Registration failed', 
        isLoading: false
      });
    }
  },
  
  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      // Changed endpoint to match server implementation
      const userData = await apiRequest('POST', '/api/login', {
        email: username, // Using email field since server expects it
        password,
      });
      
      // The apiRequest function already handles JSON parsing
      if (!userData || !userData.id) {
        throw new Error('Invalid user data received');
      }
      
      set({ user: userData, isAuthenticated: true, isLoading: false });
    } catch (error) {
      console.error('Login error:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Login failed', 
        isLoading: false
      });
    }
  },
  
  logout: async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include'
      });
      set({ user: null, isAuthenticated: false });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useAuthStore;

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
      const response = await apiRequest('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: username, // Using email field since server expects it
          password,
        })
      });
      
      // No need to parse since apiRequest already handles it
      const user = response;
        
      if (!user || !user.id) {
        throw new Error('Invalid user data received');
      }
      
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      console.error('Login error:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Login failed', 
        isLoading: false
      });
    }
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useAuthStore;

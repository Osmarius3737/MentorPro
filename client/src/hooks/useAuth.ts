import { useContext } from 'react';
import { AuthProvider } from '@/components/AuthProvider';

// Re-export the useAuth hook from AuthProvider
export { useAuth } from '@/components/AuthProvider';

// Export helper functions
export function redirectToLogin() {
  // Save current path for redirect after login
  const currentPath = window.location.pathname;
  if (currentPath !== '/auth' && currentPath !== '/') {
    localStorage.setItem('redirectAfterLogin', currentPath);
  }
  window.location.href = '/auth';
}

export async function checkAuthentication(): Promise<boolean> {
  try {
    const response = await fetch('/api/user', {
      credentials: 'include',
    });
    return response.ok;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
}

// Function to trigger auth state refresh across components
export function notifyAuthStateChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth-state-changed'));
  }
}

// Setup global fetch interceptor to detect auth issues
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  window.fetch = async function(input: RequestInfo | URL, init?: RequestInit) {
    const response = await originalFetch(input, init);

    // If we get a 401, notify all components that auth state may have changed
    if (response.status === 401 && String(input) !== '/api/user') {
      console.log('Auth error detected, notifying components');
      notifyAuthStateChanged();
    }
    return response;
  };
}
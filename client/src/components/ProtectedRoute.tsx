import { ReactNode, useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading, login, refreshAuth, user } = useAuth();
  const [authRetryCount, setAuthRetryCount] = useState(0);
  
  // Attempt to refresh auth state when component mounts
  useEffect(() => {
    const checkAuth = async () => {
      await refreshAuth();
      
      // If still not authenticated after refresh, retry a few times
      if (!isAuthenticated && authRetryCount < 3) {
        setTimeout(() => {
          console.log(`Auth retry attempt ${authRetryCount + 1}`);
          setAuthRetryCount(prev => prev + 1);
          refreshAuth();
        }, 800); // Short delay between retries
      }
    };
    
    checkAuth();
  }, [refreshAuth, isAuthenticated, authRetryCount]);
  
  // Redirect if not authenticated after retries
  useEffect(() => {
    if (!isLoading && !isAuthenticated && authRetryCount >= 3) {
      console.log('Authentication failed after retries, redirecting to login');
      // Save current path and redirect to login
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
      login();
    }
  }, [isAuthenticated, isLoading, login, authRetryCount]);

  // Handle loading state
  if (isLoading || (!isAuthenticated && authRetryCount < 3)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 mt-2">Loading...</span>
        {authRetryCount > 0 && (
          <span className="text-sm text-muted-foreground mt-2">
            Verifying authentication... ({authRetryCount}/3)
          </span>
        )}
      </div>
    );
  }

  // Double-check that we have a user object
  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <button 
          onClick={login}
          className="px-4 py-2 bg-primary text-white rounded-md"
        >
          Please log in again
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
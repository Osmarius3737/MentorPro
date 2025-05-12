import { ReactNode, useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading, login, refreshAuth, user } = useAuth();
  const [authRetryCount, setAuthRetryCount] = useState(0);
  const [loginInProgress, setLoginInProgress] = useState(false);
  
  // Helper function to attempt direct mock login
  const attemptMockLogin = async () => {
    try {
      setLoginInProgress(true);
      console.log("Attempting direct mock login...");
      
      const response = await fetch('/api/mock-login', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (response.ok) {
        console.log("Mock login successful");
        await refreshAuth();
        return true;
      } else {
        console.error("Mock login failed");
        return false;
      }
    } catch (error) {
      console.error("Error during mock login:", error);
      return false;
    } finally {
      setLoginInProgress(false);
    }
  };
  
  // Attempt to refresh auth state when component mounts
  useEffect(() => {
    const checkAuth = async () => {
      await refreshAuth();
      
      // If still not authenticated after refresh, retry with mock login
      if (!isAuthenticated && authRetryCount < 3) {
        setTimeout(async () => {
          console.log(`Auth retry attempt ${authRetryCount + 1}`);
          setAuthRetryCount(prev => prev + 1);
          
          // Try direct mock login if regular refresh fails
          if (authRetryCount === 1) {
            const success = await attemptMockLogin();
            if (success) {
              console.log("Successfully logged in with mock login");
              return;
            }
          } else {
            refreshAuth();
          }
        }, 800); // Short delay between retries
      }
    };
    
    checkAuth();
  }, [refreshAuth, isAuthenticated, authRetryCount]);
  
  // Handle loading state
  if (isLoading || loginInProgress || (!isAuthenticated && authRetryCount < 3)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 mt-2">Loading...</span>
        {authRetryCount > 0 && (
          <span className="text-sm text-muted-foreground mt-2">
            Verifying authentication... ({authRetryCount}/3)
          </span>
        )}
        {loginInProgress && (
          <span className="text-sm text-primary mt-2">
            Logging in...
          </span>
        )}
      </div>
    );
  }

  // Allow manual mock login for development
  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h2 className="text-xl font-semibold">Authentication Required</h2>
        <p className="text-muted-foreground">You need to be logged in to access this page</p>
        
        <div className="flex gap-4 mt-4">
          <Button 
            variant="outline"
            onClick={login}
            className="px-4 py-2"
          >
            Regular Login
          </Button>
          
          <Button 
            onClick={attemptMockLogin}
            className="px-4 py-2"
          >
            Quick Dev Login
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
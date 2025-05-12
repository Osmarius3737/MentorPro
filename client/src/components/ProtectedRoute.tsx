import { ReactNode, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { queryClient } from '@/lib/queryClient';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading, user, loginMutation } = useAuth();
  
  // Store the current path for redirect after login
  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
    }
  }, [isAuthenticated, isLoading]);
  
  // Handle redirect to auth page
  const redirectToLogin = () => {
    // Save current location for redirect after login
    localStorage.setItem('redirectAfterLogin', window.location.pathname);
    setLocation('/auth');
  };
  
  // Try quick dev login for development
  const attemptDevLogin = async () => {
    try {
      console.log("Attempting dev login...");
      
      const response = await fetch('/api/dev-login', {
        method: 'GET',
        credentials: 'include',
      });
      
      if (response.ok) {
        console.log("Dev login successful");
        // Refresh auth state
        queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
        return true;
      } else {
        console.error("Dev login failed");
        return false;
      }
    } catch (error) {
      console.error("Error during dev login:", error);
      return false;
    }
  };
  
  // Handle loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 mt-2">Checking authentication...</span>
      </div>
    );
  }

  // Handle unauthenticated state
  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h2 className="text-xl font-semibold">Authentication Required</h2>
        <p className="text-muted-foreground">You need to be logged in to access this page</p>
        
        <div className="flex flex-col gap-4 mt-4 w-full max-w-xs">
          <Button 
            onClick={redirectToLogin}
            className="w-full"
          >
            Log in or Register
          </Button>
          
          {process.env.NODE_ENV === 'development' && (
            <Button 
              onClick={attemptDevLogin}
              variant="outline"
              className="w-full"
            >
              Quick Dev Login
            </Button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
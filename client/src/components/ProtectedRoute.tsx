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
      
      // Login with default test credentials
      loginMutation.mutate({
        email: "test@example.com",
        password: "password123"
      });
      
      return true;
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
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-md relative">
          {/* Decorative elements */}
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10"></div>
          
          <div className="bg-background/70 backdrop-blur-lg rounded-2xl p-8 border border-border/30 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="bg-primary/10 p-4 rounded-full mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary h-8 w-8">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </div>
              
              <h2 className="text-2xl font-bold tracking-tight mb-2">Authentication Required</h2>
              <p className="text-foreground/70 mb-8">Please log in or create an account to access this content and track your learning progress</p>
            
              <div className="flex flex-col w-full gap-4">
                <Button 
                  onClick={redirectToLogin}
                  size="lg"
                  className="w-full btn-pulse shadow-md"
                >
                  Log in or Sign up
                </Button>
                
                {process.env.NODE_ENV === 'development' && (
                  <Button 
                    onClick={attemptDevLogin}
                    variant="outline"
                    size="lg"
                    className="w-full hover:bg-secondary transition-colors duration-200"
                  >
                    Quick Dev Login
                  </Button>
                )}
                
                <p className="text-foreground/60 text-sm mt-4">
                  By logging in, you'll be able to track your progress, earn rewards, and access all learning materials.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import useAuthStore from '@/store/useAuthStore';
import { Loader2, AlertCircle, Mail, Lock } from 'lucide-react';

const LoginPage = () => {
  const [, navigate] = useLocation();
  const { login, isLoading, error, clearError } = useAuthStore();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  
  const [formErrors, setFormErrors] = useState({
    username: '',
    password: ''
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
    clearError();
  };
  
  const validateForm = () => {
    let isValid = true;
    const errors = { ...formErrors };
    
    if (!formData.username.trim()) {
      errors.username = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.username)) {
      errors.username = 'Please enter a valid email address';
      isValid = false;
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      await login(formData.username, formData.password);
      
      toast({
        title: "Login Successful",
        description: "Welcome back to Mentor!",
      });
      
      navigate('/');
    } catch (error) {
      // Error is handled by the store and displayed below
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh] py-12 px-4">
      <Card className="w-full max-w-md border-border/40 shadow-lg rounded-xl overflow-hidden">
        <CardHeader className="space-y-2 bg-indigo-50/30 border-b border-border/30 pb-6">
          <CardTitle className="text-2xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-600/90 to-indigo-800/90">
            Sign in to your account
          </CardTitle>
          <CardDescription className="text-center text-indigo-600/60">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-md flex items-start mb-6 border border-red-200">
              <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-foreground/80">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-indigo-400/70" />
                <Input
                  id="username"
                  name="username"
                  placeholder="john@example.com"
                  type="email"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="pl-10 border-input/40 focus-visible:ring-indigo-400/30"
                />
              </div>
              {formErrors.username && (
                <p className="text-sm text-red-500 mt-1">{formErrors.username}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-foreground/80">Password</Label>
                <Button variant="link" className="p-0 h-auto text-xs text-indigo-500 hover:text-indigo-600" disabled={isLoading}>
                  Forgot password?
                </Button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-indigo-400/70" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="pl-10 border-input/40 focus-visible:ring-indigo-400/30"
                />
              </div>
              {formErrors.password && (
                <p className="text-sm text-red-500 mt-1">{formErrors.password}</p>
              )}
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-indigo-500/80 hover:bg-indigo-600/90 text-white transition-colors mt-2" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col pb-6">
          <div className="text-sm text-neutral-500 text-center mt-2">
            Don't have an account?{' '}
            <Link href="/register" className="text-indigo-500 hover:text-indigo-600 hover:underline transition-colors font-medium">
              Sign up
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default LoginPage;

import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2 } from 'lucide-react';

// Create Zod schemas for form validation
const loginSchema = z.object({
  email: z.string().email({
    message: 'Please enter a valid email address',
  }),
  password: z.string().min(6, {
    message: 'Password must be at least 6 characters',
  }),
});

const registerSchema = z.object({
  email: z.string().email({
    message: 'Please enter a valid email address',
  }),
  password: z.string().min(6, {
    message: 'Password must be at least 6 characters',
  }),
  confirmPassword: z.string().min(6, {
    message: 'Password must be at least 6 characters',
  }),
  firstName: z.string().min(1, {
    message: 'First name is required',
  }),
  lastName: z.string().min(1, {
    message: 'Last name is required',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>('login');
  const [location, setLocation] = useLocation();
  const { user, isLoading, isAuthenticated, loginMutation, registerMutation } = useAuth();

  // If user is already authenticated, redirect to home or the saved redirect path
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectPath = localStorage.getItem('redirectAfterLogin') || '/';
      localStorage.removeItem('redirectAfterLogin');
      setLocation(redirectPath);
    }
  }, [isAuthenticated, user, setLocation]);

  // Initialize login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Initialize register form
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
    },
  });

  // Handle login form submission
  function onLoginSubmit(values: LoginFormValues) {
    loginMutation.mutate(values);
  }

  // Handle register form submission
  function onRegisterSubmit(values: RegisterFormValues) {
    const { confirmPassword, ...registerData } = values;
    registerMutation.mutate(registerData);
  }

  // If already authenticated and waiting for redirect
  if (isLoading || (isAuthenticated && user)) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 relative">
      {/* Decorative background elements */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute top-1/3 -right-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10"></div>
      
      <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Welcome to <span className="text-primary bg-clip-text bg-gradient-to-r from-primary to-accent">Mentor</span>
            </h1>
            <p className="mt-4 text-xl text-foreground/70">
              Your platform for creating and consuming educational content. Learn new skills, share your knowledge, and earn rewards.
            </p>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-start auth-container">
              <div className="mr-5 auth-hero-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M12 16v-4"></path>
                  <path d="M12 8h.01"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-1">Learn at your own pace</h3>
                <p className="text-foreground/60">Access courses anytime, anywhere with our flexible learning platform that adapts to your schedule</p>
              </div>
            </div>
            
            <div className="flex items-start auth-container">
              <div className="mr-5 auth-hero-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
                  <path d="m9 12 2 2 4-4"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-1">Earn while you learn</h3>
                <p className="text-foreground/60">Get rewarded for your progress and share your knowledge to earn even more through our unique currency system</p>
              </div>
            </div>
            
            <div className="flex items-start auth-container">
              <div className="mr-5 auth-hero-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-1">Join a community of learners</h3>
                <p className="text-foreground/60">Connect with others who share your interests and collaborate on projects in our vibrant learning community</p>
              </div>
            </div>
          </div>
        </div>

        {/* Auth Form */}
        <div className="w-full max-w-md mx-auto relative">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-2xl -z-10"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent/5 rounded-full blur-2xl -z-10"></div>
          
          <Card className="backdrop-blur-sm border border-border/50 shadow-xl">
            <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 p-1">
                <TabsTrigger value="login" className="text-base">Login</TabsTrigger>
                <TabsTrigger value="register" className="text-base">Sign Up</TabsTrigger>
              </TabsList>
  
              {/* Login Tab */}
              <TabsContent value="login">
                <CardHeader className="pb-3">
                  <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
                  <CardDescription className="text-foreground/60">
                    Enter your credentials to access your account
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground/80">Email</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="you@example.com" 
                                className="input-clean"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground/80">Password</FormLabel>
                            <FormControl>
                              <Input 
                                type="password" 
                                placeholder="••••••" 
                                className="input-clean"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full btn-pulse shadow-md mt-6" 
                        size="lg"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Logging in...
                          </>
                        ) : (
                          "Login"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pt-0">
                  <div className="text-sm text-center text-foreground/70">
                    Don't have an account?{' '}
                    <button 
                      className="text-primary font-medium hover:underline cursor-pointer transition-all duration-200" 
                      onClick={() => setActiveTab('register')}
                    >
                      Sign up now
                    </button>
                  </div>
                </CardFooter>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register">
                <CardHeader className="pb-3">
                  <CardTitle className="text-2xl font-bold tracking-tight">Create your account</CardTitle>
                  <CardDescription className="text-foreground/60">
                    Join our learning community today
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={registerForm.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground/80">First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John" className="input-clean" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground/80">Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Doe" className="input-clean" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={registerForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground/80">Email</FormLabel>
                            <FormControl>
                              <Input placeholder="you@example.com" className="input-clean" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground/80">Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" className="input-clean" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground/80">Confirm Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" className="input-clean" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full btn-pulse shadow-md mt-6" 
                        size="lg"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating account...
                          </>
                        ) : (
                          "Create Account"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pt-0">
                  <div className="text-sm text-center text-foreground/70">
                    Already have an account?{' '}
                    <button 
                      className="text-primary font-medium hover:underline cursor-pointer transition-all duration-200" 
                      onClick={() => setActiveTab('login')}
                    >
                      Log in instead
                    </button>
                  </div>
                </CardFooter>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}
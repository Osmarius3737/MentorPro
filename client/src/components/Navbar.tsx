import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/components/AuthProvider';
import { 
  Menu, 
  School, 
  Star, 
  Bell, 
  User,
  LogOut,
  Book, 
  PlusCircle, 
  Compass,
  Loader2,
  Gamepad,
  Palette,
  Bot,
  BrainCircuit
} from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading, logoutMutation } = useAuth();

  const navItems = [
    { label: 'Home', path: '/', icon: <School className="w-4 h-4 mr-2" /> },
    { label: 'Explore', path: '/explore', icon: <Compass className="w-4 h-4 mr-2" /> },
    { label: 'Dashboard', path: '/dashboard', icon: <Book className="w-4 h-4 mr-2" /> },
    { label: 'My Courses', path: '/my-courses', icon: <Book className="w-4 h-4 mr-2" /> },
    { label: 'Create', path: '/create-course', icon: <PlusCircle className="w-4 h-4 mr-2" /> },
    { label: 'Study Companion', path: '/study-companion', icon: <BrainCircuit className="w-4 h-4 mr-2" /> },
    { label: 'Games', path: '/games', icon: <Gamepad className="w-4 h-4 mr-2" /> },
    { label: 'AI Settings', path: '/ai-settings', icon: <Star className="w-4 h-4 mr-2" /> },
  ];

  return (
    <nav className="backdrop-blur-sm bg-background/90 border-b border-border/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center group">
              <School className="text-primary w-6 h-6 mr-2 transition-transform duration-300 group-hover:scale-110" />
              <span className="font-heading font-bold text-xl text-primary tracking-tight">Mentor</span>
            </Link>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-1">
              {navItems.map(item => (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className={`inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    location === item.path 
                      ? 'bg-secondary text-secondary-foreground' 
                      : 'text-foreground/70 hover:bg-background hover:text-foreground'
                  }`}
                >
                  <span className="flex items-center">
                    {item.icon}
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {isAuthenticated ? (
              <>
                <button className="rounded-full p-2 text-foreground/70 hover:bg-secondary hover:text-foreground transition-colors duration-200">
                  <Bell className="w-5 h-5" />
                </button>
                <div className="flex items-center px-3 py-1.5 rounded-full bg-secondary/50">
                  <span className="flex items-center text-sm font-medium text-foreground/90">
                    <Star className="text-accent w-4 h-4 mr-1.5" />
                    <span>{user?.currency || 0}</span>
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 overflow-hidden border-2 border-transparent hover:border-primary/20 transition-all duration-200">
                      <Avatar className="h-full w-full">
                        <AvatarImage 
                          src={user?.avatar || "https://github.com/shadcn.png"} 
                          alt={user?.displayName || "User"} 
                        />
                        <AvatarFallback className="bg-primary/10 text-primary font-medium">
                          {user?.displayName?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer flex w-full">
                        <User className="mr-2 h-4 w-4 text-primary" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/theme-settings" className="cursor-pointer flex w-full">
                        <Palette className="mr-2 h-4 w-4 text-primary" />
                        <span>Visualization Themes</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/currency" className="cursor-pointer flex w-full">
                        <Star className="mr-2 h-4 w-4 text-primary" />
                        <span>Currency Store</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => logoutMutation.mutate()} 
                      className="cursor-pointer flex w-full"
                      disabled={logoutMutation.isPending}
                    >
                      {logoutMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary" />
                          <span>Logging out...</span>
                        </>
                      ) : (
                        <>
                          <LogOut className="mr-2 h-4 w-4 text-primary" />
                          <span>Log out</span>
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Button variant="ghost" asChild className="hover:bg-secondary transition-colors duration-200">
                  <Link href="/auth">Log in</Link>
                </Button>
                <Button asChild className="btn-pulse shadow-md">
                  <Link href="/auth">Sign up</Link>
                </Button>
              </div>
            )}
          </div>
          
          <div className="-mr-2 flex items-center sm:hidden">
            <Button
              variant="ghost"
              className="inline-flex items-center justify-center rounded-md p-2 text-foreground/70 hover:text-foreground hover:bg-secondary transition-colors duration-200"
              onClick={() => setIsOpen(!isOpen)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="sm:hidden bg-background/95 backdrop-blur-sm">
          <div className="pt-2 pb-3 space-y-0.5 px-2">
            {navItems.map(item => (
              <Link
                key={item.path}
                href={item.path}
                className={`block px-4 py-2.5 rounded-md text-base font-medium transition-all duration-200 ${
                  location === item.path
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-foreground/70 hover:bg-background hover:text-foreground'
                }`}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center">
                  {item.icon}
                  {item.label}
                </div>
              </Link>
            ))}
          </div>
          
          {isAuthenticated ? (
            <div className="pt-4 pb-3 border-t border-border/50">
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarImage 
                      src={user?.avatar || "https://github.com/shadcn.png"} 
                      alt={user?.displayName || "User"} 
                    />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {user?.displayName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-foreground">{user?.displayName}</div>
                  <div className="text-sm text-foreground/60">{user?.email}</div>
                </div>
                <div className="ml-auto flex items-center space-x-4">
                  <button className="flex-shrink-0 rounded-full p-2 text-foreground/70 hover:bg-secondary hover:text-foreground transition-colors duration-200">
                    <Bell className="h-5 w-5" />
                  </button>
                  <div className="flex items-center px-3 py-1.5 rounded-full bg-secondary/50">
                    <Star className="text-accent h-4 w-4 mr-1.5" />
                    <span className="text-sm font-medium text-foreground/90">{user?.currency || 0}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-1 px-2">
                <Link
                  href="/profile"
                  className="block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2 text-primary" />
                    Profile
                  </div>
                </Link>
                <Link
                  href="/currency"
                  className="block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center">
                    <Star className="w-4 h-4 mr-2 text-primary" />
                    Currency Store
                  </div>
                </Link>
                <button
                  onClick={() => {
                    logoutMutation.mutate();
                    setIsOpen(false);
                  }}
                  className="w-full text-left block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  disabled={logoutMutation.isPending}
                >
                  <div className="flex items-center">
                    {logoutMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin text-primary" />
                        Logging out...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4 mr-2 text-primary" />
                        Log out
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-4 pb-5 border-t border-border/50">
              <div className="flex items-center justify-center space-x-4 px-4">
                <Button variant="ghost" className="w-full hover:bg-secondary transition-colors duration-200" asChild>
                  <Link href="/auth" onClick={() => setIsOpen(false)}>
                    Log in
                  </Link>
                </Button>
                <Button className="w-full shadow-md btn-pulse" asChild>
                  <Link href="/auth" onClick={() => setIsOpen(false)}>
                    Sign up
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

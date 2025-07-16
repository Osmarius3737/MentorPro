import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/components/AuthProvider';
import GlobalSearch from '@/components/GlobalSearch';
import { 
  User,
  Menu,
  X,
  Home,
  BookOpen,
  Trophy,
  Settings,
  LogOut,
  Bell,
  Search,
  BookMarked,
  Gamepad2,
  Sparkles,
  School,
  Compass,
  Book,
  PlusCircle,
  Gamepad,
  Star,
  Command,
  Palette,
  Loader2,
  ShoppingCart,
  Brain,
  FileText,
  Languages
} from 'lucide-react';

const Navbar = () => {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  const isAuthenticated = !!user;

  // Keyboard shortcut for search (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { label: 'Home', path: '/', icon: <School className="w-4 h-4 mr-2" /> },
    { label: 'Explore', path: '/explore', icon: <Compass className="w-4 h-4 mr-2" /> },
    { label: 'Dashboard', path: '/dashboard', icon: <Book className="w-4 h-4 mr-2" /> },
    { label: 'Language Progress', path: '/language-progress', icon: <Languages className="w-4 h-4 mr-2" /> },
    { label: 'Manage Courses', path: '/courses/manage', icon: <Settings className="w-4 h-4 mr-2" /> },
    { label: 'Create Course', path: '/create-course', icon: <PlusCircle className="w-4 h-4 mr-2" /> },
    { label: 'Mentor Notes', path: '/mentor-notes', icon: <Brain className="w-4 h-4 mr-2" /> },
    { label: 'Games', path: '/games', icon: <Gamepad className="w-4 h-4 mr-2" /> },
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
             <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSearchOpen(true)}
              className="hidden md:flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Search className="h-4 w-4" />
              <span>Search...</span>
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                <Command className="h-2.5 w-2.5 mr-1" />
                K
              </Badge>
            </Button>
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
                      <Link href="/store" className="cursor-pointer flex w-full">
                        <ShoppingCart className="mr-2 h-4 w-4 text-primary" />
                        <span>Store</span>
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
           {/* Mobile search button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden mr-2"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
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
                onClick={() => setIsMenuOpen(false)}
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
                  href="/store"
                  className="block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center">
                    <ShoppingCart className="w-4 h-4 mr-2 text-primary" />
                    Store
                  </div>
                </Link>
                <Link
                  href="/achievements"
                  className="block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center">
                    <Trophy className="w-4 h-4 mr-2 text-primary" />
                    Achievements
                  </div>
                </Link>
                <Link
                  href="/profile"
                  className="block px-4 py-2.5 rounded-md text-base font-medium text-foreground/70 hover:bg-background hover:text-foreground transition-all duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2 text-primary" />
                    Profile
                  </div>
                </Link>
                <button
                  onClick={() => {
                    logoutMutation.mutate();
                    setIsMenuOpen(false);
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
                  <Link href="/auth" onClick={() => setIsMenuOpen(false)}>
                    Log in
                  </Link>
                </Button>
                <Button className="w-full shadow-md btn-pulse" asChild>
                  <Link href="/auth" onClick={() => setIsMenuOpen(false)}>
                    Sign up
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Global Search Modal */}
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </nav>
  );
};

export default Navbar;
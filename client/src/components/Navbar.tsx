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
  Gamepad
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
    { label: 'Games', path: '/games', icon: <Gamepad className="w-4 h-4 mr-2" /> },
    { label: 'AI Settings', path: '/ai-settings', icon: <Star className="w-4 h-4 mr-2" /> },
  ];

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center">
              <School className="text-primary w-6 h-6 mr-2" />
              <span className="font-heading font-bold text-xl text-primary">Mentor</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navItems.map(item => (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    location === item.path 
                      ? 'border-primary text-neutral-900' 
                      : 'border-transparent text-neutral-500 hover:border-neutral-300 hover:text-neutral-700'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {isAuthenticated ? (
              <>
                <button className="rounded-full bg-white p-1 text-neutral-400 hover:text-neutral-500">
                  <Bell className="w-5 h-5" />
                </button>
                <div className="flex items-center space-x-2">
                  <span className="flex items-center text-sm text-neutral-700">
                    <Star className="text-accent-500 w-4 h-4 mr-1" />
                    <span>{user?.currency || 0}</span>
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage 
                          src={user?.avatar || "https://github.com/shadcn.png"} 
                          alt={user?.displayName || "User"} 
                        />
                        <AvatarFallback>{user?.displayName?.charAt(0) || "U"}</AvatarFallback>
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
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/currency" className="cursor-pointer flex w-full">
                        <Star className="mr-2 h-4 w-4" />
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
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span>Logging out...</span>
                        </>
                      ) : (
                        <>
                          <LogOut className="mr-2 h-4 w-4" />
                          <span>Log out</span>
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Button variant="ghost" asChild>
                  <Link href="/auth">Log in</Link>
                </Button>
                <Button asChild>
                  <Link href="/auth">Sign up</Link>
                </Button>
              </div>
            )}
          </div>
          
          <div className="-mr-2 flex items-center sm:hidden">
            <Button
              variant="ghost"
              className="inline-flex items-center justify-center rounded-md p-2 text-neutral-400 hover:text-neutral-500 hover:bg-neutral-100 focus:outline-none"
              onClick={() => setIsOpen(!isOpen)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="sm:hidden">
          <div className="pt-2 pb-3 space-y-1">
            {navItems.map(item => (
              <Link
                key={item.path}
                href={item.path}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  location === item.path
                    ? 'border-primary text-primary bg-primary-50'
                    : 'border-transparent text-neutral-500 hover:bg-neutral-50 hover:border-neutral-300 hover:text-neutral-700'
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
            <div className="pt-4 pb-3 border-t border-neutral-200">
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarImage 
                      src={user?.avatar || "https://github.com/shadcn.png"} 
                      alt={user?.displayName || "User"} 
                    />
                    <AvatarFallback>{user?.displayName?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-neutral-800">{user?.displayName}</div>
                  <div className="text-sm font-medium text-neutral-500">{user?.email}</div>
                </div>
                <div className="ml-auto flex items-center space-x-4">
                  <button className="flex-shrink-0 rounded-full p-1 text-neutral-400 hover:text-neutral-500">
                    <Bell className="h-5 w-5" />
                  </button>
                  <div className="flex items-center space-x-1">
                    <Star className="text-accent-500 h-4 w-4" />
                    <span className="text-sm font-medium">{user?.currency || 0}</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <Link
                  href="/profile"
                  className="block px-4 py-2 text-base font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </div>
                </Link>
                <Link
                  href="/currency"
                  className="block px-4 py-2 text-base font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center">
                    <Star className="w-4 h-4 mr-2" />
                    Currency Store
                  </div>
                </Link>
                <button
                  onClick={() => {
                    logoutMutation.mutate();
                    setIsOpen(false);
                  }}
                  className="w-full text-left block px-4 py-2 text-base font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100"
                  disabled={logoutMutation.isPending}
                >
                  <div className="flex items-center">
                    {logoutMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Logging out...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4 mr-2" />
                        Log out
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-4 pb-3 border-t border-neutral-200">
              <div className="flex items-center justify-center space-x-4 px-4">
                <Button variant="ghost" className="w-full" asChild>
                  <Link href="/auth" onClick={() => setIsOpen(false)}>
                    Log in
                  </Link>
                </Button>
                <Button className="w-full" asChild>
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

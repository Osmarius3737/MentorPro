import { ReactNode } from 'react';
import { useLocation } from 'wouter';
import ModernNavigation from '@/components/ModernNavigation';
import ModernFooter from '@/components/ModernFooter';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [location] = useLocation();
  
  // Don't show navigation/footer on certain pages
  const hideNavigation = location === '/auth' || location.startsWith('/lesson-view') || location.startsWith('/modern-lesson');
  
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {!hideNavigation && <ModernNavigation />}
      <main className={hideNavigation ? "min-h-screen" : "flex-grow"}>
        {children}
      </main>
      {!hideNavigation && <ModernFooter />}
    </div>
  );
};

export default Layout;

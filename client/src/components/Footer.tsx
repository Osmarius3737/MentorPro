import { Link } from 'wouter';
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Github, 
  Youtube
} from 'lucide-react';

const Footer = () => {
  const footerLinks = [
    { name: 'About', href: '/about' },
    { name: 'Blog', href: '/blog' },
    { name: 'Jobs', href: '/jobs' },
    { name: 'Press', href: '/press' },
    { name: 'Accessibility', href: '/accessibility' },
    { name: 'Partners', href: '/partners' },
  ];

  const socialLinks = [
    { name: 'Facebook', icon: <Facebook className="h-5 w-5" />, href: '#' },
    { name: 'Instagram', icon: <Instagram className="h-5 w-5" />, href: '#' },
    { name: 'Twitter', icon: <Twitter className="h-5 w-5" />, href: '#' },
    { name: 'GitHub', icon: <Github className="h-5 w-5" />, href: '#' },
    { name: 'YouTube', icon: <Youtube className="h-5 w-5" />, href: '#' },
  ];

  return (
    <footer className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto py-12 px-4 overflow-hidden sm:px-6 lg:px-8">
        <nav className="-mx-5 -my-2 flex flex-wrap justify-center" aria-label="Footer">
          {footerLinks.map((link) => (
            <div key={link.name} className="px-5 py-2">
              <Link 
                href={link.href}
                className="text-base text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                {link.name}
              </Link>
            </div>
          ))}
        </nav>
        
        <div className="mt-8 flex justify-center space-x-6">
          {socialLinks.map((link) => (
            <a 
              key={link.name}
              href={link.href}
              className="text-muted-foreground hover:text-primary transition-colors duration-200"
            >
              <span className="sr-only">{link.name}</span>
              {link.icon}
            </a>
          ))}
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-base text-muted-foreground">
            &copy; {new Date().getFullYear()} Mentor. All rights reserved.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            A professional learning platform for skill development and certification.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

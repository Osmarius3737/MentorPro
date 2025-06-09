import { Link } from 'wouter';
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Github, 
  Youtube
} from 'lucide-react';
import tigerLogo from '@assets/ChatGPT Image 9.06.2025 o 21_35_35_1749498904620.png';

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
    <footer className="bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto py-12 px-4 overflow-hidden sm:px-6 lg:px-8">
        <div className="flex justify-center mb-8">
          <div className="flex items-center">
            <img 
              src={tigerLogo} 
              alt="Tiger Mentor" 
              className="w-10 h-10 mr-3 rounded-lg object-cover" 
            />
            <span className="font-bold text-2xl text-gray-900">Mentor</span>
          </div>
        </div>
        
        <nav className="-mx-5 -my-2 flex flex-wrap justify-center" aria-label="Footer">
          {footerLinks.map((link) => (
            <div key={link.name} className="px-5 py-2">
              <Link 
                href={link.href}
                className="text-base text-neutral-500 hover:text-neutral-900"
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
              className="text-neutral-400 hover:text-neutral-500"
            >
              <span className="sr-only">{link.name}</span>
              {link.icon}
            </a>
          ))}
        </div>
        
        <p className="mt-8 text-center text-base text-neutral-400">
          &copy; {new Date().getFullYear()} Mentor, Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;

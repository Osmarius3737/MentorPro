import React from "react";
import { Link } from "wouter";
import { Brain, Github, Twitter, Mail, Heart } from "lucide-react";

export default function ModernFooter() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: "Features", href: "#features" },
      { label: "Courses", href: "/explore" },
      { label: "Pricing", href: "/pricing" },
      { label: "Updates", href: "/updates" },
    ],
    Company: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
    Resources: [
      { label: "Documentation", href: "/docs" },
      { label: "Help Center", href: "/help" },
      { label: "Community", href: "/community" },
      { label: "Status", href: "/status" },
    ],
    Legal: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Security", href: "/security" },
      { label: "Cookies", href: "/cookies" },
    ],
  };

  return (
    <footer className="bg-slate-50 border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Mentor
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              AI-powered learning platform for educators and students. 
              Create, learn, and grow together.
            </p>
            <div className="flex items-center gap-3">
              <a 
                href="https://github.com" 
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-gray-300 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="h-4 w-4 text-gray-600" />
              </a>
              <a 
                href="https://twitter.com" 
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-gray-300 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Twitter className="h-4 w-4 text-gray-600" />
              </a>
              <a 
                href="mailto:hello@mentor.app" 
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-gray-300 transition-colors"
              >
                <Mail className="h-4 w-4 text-gray-600" />
              </a>
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                {category}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>
                      <span className="text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center text-sm text-gray-600">
            <span>© {currentYear} Mentor. All rights reserved.</span>
          </div>
          
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-red-500 fill-current" />
            <span>for learners everywhere</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
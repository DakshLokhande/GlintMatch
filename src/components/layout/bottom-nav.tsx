'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Home, Bookmark, FileText, UserCircle, LayoutDashboard, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const BottomNav = () => {
  const pathname = usePathname();
  const [role, setRole] = useState<'user' | 'employer'>('user');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuthStatus = () => {
    const role = localStorage.getItem("role");

    if (role === "employer") {
      setRole("employer");
      setIsAuthenticated(true);
    } else if (role === "user") {
      setRole("user");
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, [pathname]);

  useEffect(() => {
    // Listen for storage changes (login/logout from other tabs or same tab)
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const userNavLinks = [
    { href: '/', label: 'Discover', icon: Home },
    { href: '/saved-jobs', label: 'Saved', icon: Bookmark },
    { href: '/cv-builder', label: 'CV', icon: FileText },
    { href: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const employerNavLinks = [
    { href: '/employer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/employer/post-job', label: 'Post Job', icon: PlusCircle },
  ];

  const navLinks = role === 'employer' ? employerNavLinks : userNavLinks;

  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-xl border-t border-white/5 z-50">
      <div className="mx-auto max-w-5xl lg:max-w-6xl w-full px-4 h-16 flex justify-around items-center">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;

          return (
            <Link 
              key={link.href} 
              href={link.href} 
              className={`flex flex-col items-center gap-1 flex-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-purple-500/20 text-purple-400' 
                  : 'text-gray-400 hover:bg-gray-800/30 hover:text-gray-200'
              }`}
            >
              <Icon className={`h-6 w-6 transition-all duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-xs transition-all duration-200">
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserCircle, LogIn, ArrowLeft } from 'lucide-react';
import GlintLogo from '../icons/glint-logo';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const Header = () => {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<'user' | 'employer' | 'admin'>('user');

  const checkAuthStatus = () => {
    const role = localStorage.getItem("role");

    if (role === "employer") {
      setUserRole("employer");
      setIsAuthenticated(true);
    } else if (role === "user") {
      setUserRole("user");
      setIsAuthenticated(true);
    } else if (role === "admin") {
      setUserRole("admin");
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
    { href: '/', label: 'Discover' },
    { href: '/saved-jobs', label: 'Saved Jobs' },
    { href: '/applied-jobs', label: 'Applied' },
    { href: '/cv-builder', label: 'CV Builder' },
    { href: '/preferences', label: 'Preferences' },
  ];

  const employerNavLinks = [
    { href: '/employer/dashboard', label: 'Dashboard' },
    { href: '/employer/post-job', label: 'Post a Job' },
    { href: '/employer/selected-applicants', label: 'Selected Applicants' },
    { href: '/employer/profile', label: 'Profile' },
  ];

  const adminNavLinks = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/employers', label: 'Employers' },
    { href: '/admin/jobs', label: 'Jobs' },
    { href: '/admin/reports', label: 'Reports' },
  ];

  const navLinks = userRole === 'employer' ? employerNavLinks : userRole === 'admin' ? adminNavLinks : userNavLinks;

  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout failed", error);
    }

    localStorage.clear();
    sessionStorage.clear();
    router.push("/welcome");
  };

  return (
    <header className="bg-black/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40 shadow-lg">
      <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 flex justify-between items-center h-16">
        <div className="flex items-center gap-2">
          {pathname !== '/' && pathname !== '/welcome' ? (
            <button
              onClick={() => router.back()}
              className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </button>
          ) : null}

          <Link href="/" className="flex items-center gap-2">
            <GlintLogo className="text-primary" />
            <span className="font-headline text-2xl font-bold text-foreground">
              GlintMatch
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          {isAuthenticated ? (
            <>
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-all duration-200 ${
                    pathname === link.href 
                      ? 'text-purple-500 border-b-2 border-purple-500 pb-1' 
                      : 'text-gray-400 hover:text-gray-200 hover:border-b-2 hover:border-gray-600 pb-1'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {userRole === 'user' && (
                <Button asChild>
                  <Link href="/profile">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost">
                <Link href="/welcome">
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link href="/welcome">
                  Signup
                </Link>
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
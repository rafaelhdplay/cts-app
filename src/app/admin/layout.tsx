'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

const ADMIN_EMAIL = 'cruzterrasanta@outlook.com';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) {
      return; // Do nothing while loading
    }

    const isLoginPage = pathname === '/admin/login';

    if (!user) {
      // If user is not logged in, they must be sent to the login page
      if (!isLoginPage) {
        router.replace('/admin/login');
      }
    } else {
      // User is logged in
      if (user.email !== ADMIN_EMAIL) {
        // If the email is not the admin's, sign out and redirect to login
        signOut(auth).then(() => {
          // Optionally show a message about unauthorized access
          router.replace('/admin/login');
        });
        return;
      }
      
      // If the authenticated admin is on the login page, redirect to dashboard
      if (isLoginPage) {
        router.replace('/admin/dashboard');
      }
    }
  }, [user, isLoading, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Allow access to login page for non-users or to the dashboard for the admin
  const isLoginPage = pathname === '/admin/login';
  if ((isLoginPage && !user) || (!isLoginPage && user?.email === ADMIN_EMAIL)) {
    return <>{children}</>;
  }
  
  // This return is a fallback, but the effects should handle all routing.
  return null;
}

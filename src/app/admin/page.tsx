'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This page just redirects to the correct admin section.
export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    // The AdminLayout will handle the logic of where to send the user,
    // so we can just redirect to a default admin page and let it sort it out.
    router.replace('/admin/dashboard');
  }, [router]);

  // Render nothing, or a loading spinner, while redirecting.
  return null;
}

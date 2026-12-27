'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Guards the Admin portal.
 * If the logged-in user is not ADMIN (or no user at all), redirect to /admin/login.
 */
export default function AdminPortalGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('online_user');
      if (!raw) { router.replace('/admin/login'); return; }
      const user = JSON.parse(raw);
      if (user?.role !== 'ADMIN') {
        router.replace('/admin/login');
      }
    } catch {
      router.replace('/admin/login');
    }
  }, [router]);

  return <>{children}</>;
}

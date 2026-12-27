'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Guards the Seller portal.
 * If the logged-in user is not SELLER (or no user at all), redirect to /seller/login.
 */
export default function SellerPortalGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('online_user');
      if (!raw) { router.replace('/seller/login'); return; }
      const user = JSON.parse(raw);
      if (user?.role !== 'SELLER') {
        router.replace('/seller/login');
      }
    } catch {
      router.replace('/seller/login');
    }
  }, [router]);

  return <>{children}</>;
}

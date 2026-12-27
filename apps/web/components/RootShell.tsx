'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

// Routes where the customer Navbar and Footer must NOT appear.
// Admin and Seller portals are fully self-contained with their own sidebars.
const PORTAL_PREFIXES = ['/dashboard/admin', '/dashboard/seller', '/admin/login', '/seller/login'];

export default function RootShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isPortal = PORTAL_PREFIXES.some(prefix => pathname.startsWith(prefix));

  if (isPortal) {
    // Render naked — no Navbar, no Footer, no background wrapper.
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

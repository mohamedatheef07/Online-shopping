import SellerPortalGuard from '../../../components/SellerPortalGuard';

// Seller portal: fully isolated layout (no customer Navbar/Footer) + role guard.
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return <SellerPortalGuard>{children}</SellerPortalGuard>;
}

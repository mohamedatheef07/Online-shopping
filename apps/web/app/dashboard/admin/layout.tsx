import AdminPortalGuard from '../../../components/AdminPortalGuard';

// Admin portal: fully isolated layout (no customer Navbar/Footer) + role guard.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminPortalGuard>{children}</AdminPortalGuard>;
}

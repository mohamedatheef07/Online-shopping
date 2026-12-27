import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import RootShell from '../components/RootShell';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  variable: '--font-serif',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "On•Line | Sri Lanka's Curated Multi-Vendor Marketplace",
  description:
    "Discover Sri Lanka's premier marketplace for dresses, cosmetics, skincare, fashion accessories, shoes, and handcrafted goods with islandwide delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-stone-50/50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans selection:bg-emerald-600 selection:text-white">
        {/* RootShell is a client component that conditionally renders
            the customer Navbar/Footer only when NOT inside admin or seller portals */}
        <RootShell>{children}</RootShell>
      </body>
    </html>
  );
}

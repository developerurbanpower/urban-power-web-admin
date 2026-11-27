import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AdminShell } from '@/components/AdminShell';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Urban Power Admin — Operations Dashboard',
  description: 'Manage Beauty Services, Bookings, Beautician Assignment, Scrap Requests, and CMS.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}

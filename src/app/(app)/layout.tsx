import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { Sidebar } from '@/components/layout/sidebar';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';
import { NotificationBell } from '@/components/layout/notification-bell';

export const metadata: Metadata = { title: { default: 'Dashboard', template: '%s | CineBoard' } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session) redirect('/login');

  return (
    <div className="flex h-screen bg-[var(--bg-secondary)]">
      <Sidebar />
      <main className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-primary)] px-4 md:justify-end md:px-6">
          <MobileSidebar />
          <NotificationBell />
        </header>
        <div id="main-content" role="main" aria-label="Main content" className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}

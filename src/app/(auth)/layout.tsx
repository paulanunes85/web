import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign In' };

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (session) redirect('/dashboard');

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-secondary)] p-4">
      {children}
    </main>
  );
}

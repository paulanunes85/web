import type { Metadata } from 'next';
import { createServerCaller } from '@/lib/trpc/server';
import { EmptyState } from '@/components/ui/empty-state';
import { DashboardView } from './dashboard-view';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const caller = await createServerCaller();
  const productions = await caller.production.list({});

  if (productions.length === 0) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Dashboard
          </h1>
        </div>
        <EmptyState
          title="No productions yet"
          description="Create your first production to get started."
        />
      </div>
    );
  }

  return <DashboardView productions={productions} />;
}

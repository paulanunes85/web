import type { Metadata } from 'next';
import { createServerCaller } from '@/lib/trpc/server';
import { ProductionCard } from '@/components/productions/production-card';
import { EmptyState } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const caller = await createServerCaller();
  const productions = await caller.production.list({});

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Productions</h1>
      </div>

      {productions.length === 0 ? (
        <EmptyState
          title="No productions yet"
          description="Create your first production to get started."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {productions.map((production) => (
            <ProductionCard key={production.id} production={production} />
          ))}
        </div>
      )}
    </div>
  );
}

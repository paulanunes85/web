import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createServerCaller } from '@/lib/trpc/server';
import { ProductionCard } from '@/components/productions/production-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Productions' };

export default async function ProductionsPage() {
  const caller = await createServerCaller();
  const productions = await caller.production.list({});

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">All Productions</h1>
        <Button render={<Link href="/productions/new" />} className="min-h-[44px]">
          <Plus className="size-4" aria-hidden="true" />
          New Production
        </Button>
      </div>

      {productions.length === 0 ? (
        <EmptyState
          title="No productions"
          description="No productions have been created yet."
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

'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, CalendarDaysIcon } from 'lucide-react';
import { TimelineView } from '@/components/objectives/timeline-view';

export default function TimelinePage({
  params,
}: {
  params: Promise<{ productionId: string }>;
}) {
  const { productionId } = use(params);

  return (
    <div className="p-6">
      <Link
        href={`/productions/${productionId}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        Back to Production
      </Link>

      <div className="mb-6 flex items-center gap-2">
        <CalendarDaysIcon
          className="h-6 w-6 text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          Timeline
        </h1>
      </div>

      <TimelineView productionId={productionId} />
    </div>
  );
}

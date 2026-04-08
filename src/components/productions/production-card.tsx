import Link from 'next/link';
import { cn } from '@/lib/utils';
import { StatusPill } from '@/components/ui/status-pill';
import type { RouterOutputs } from '@cineboard/api';

type Production = RouterOutputs['production']['list'][number];

interface ProductionCardProps {
  production: Production;
  className?: string;
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date),
  );
}

export function ProductionCard({ production, className }: ProductionCardProps) {
  return (
    <Link
      href={`/productions/${production.id}`}
      className={cn(
        'group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-5 transition-shadow hover:shadow-md',
        className,
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="line-clamp-2 text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
          {production.title}
        </h2>
        <StatusPill status={production.type} />
      </div>

      {production.logline && (
        <p className="mb-4 line-clamp-2 flex-1 text-sm text-[var(--text-secondary)]">
          {production.logline}
        </p>
      )}

      <div className="mt-auto flex items-center gap-4 text-xs text-[var(--text-muted)]">
        {production.startDate && (
          <span>
            <span className="font-medium">Start</span> {formatDate(production.startDate)}
          </span>
        )}
        {production.endDate && (
          <span>
            <span className="font-medium">End</span> {formatDate(production.endDate)}
          </span>
        )}
      </div>
    </Link>
  );
}

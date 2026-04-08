import { cn } from '@/lib/utils';

type Status = 'development' | 'pre_production' | 'production' | 'post_production' | 'completed' | 'cancelled';

const STATUS_CONFIG: Record<Status, { label: string; className: string }> = {
  development:    { label: 'Development',    className: 'bg-[var(--accent-lavender)]/20 text-[var(--accent-lavender)] border-[var(--accent-lavender)]/30' },
  pre_production: { label: 'Pre-production', className: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] border-[var(--accent-blue)]/30' },
  production:     { label: 'Production',     className: 'bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] border-[var(--accent-amber)]/30' },
  post_production:{ label: 'Post-production',className: 'bg-[var(--accent-rose)]/20 text-[var(--accent-rose)] border-[var(--accent-rose)]/30' },
  completed:      { label: 'Completed',      className: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },
  cancelled:      { label: 'Cancelled',      className: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)] border-[var(--text-muted)]/30' },
};

interface StatusPillProps {
  status: string;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const config = STATUS_CONFIG[status as Status] ?? {
    label: status,
    className: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)] border-[var(--text-muted)]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}

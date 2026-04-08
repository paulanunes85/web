import { cn } from '@/lib/utils';

type StatusKey =
  /* Production statuses */
  | 'development'
  | 'pre_production'
  | 'production'
  | 'post_production'
  | 'completed'
  | 'cancelled'
  /* Objective statuses */
  | 'todo'
  | 'in_progress'
  | 'done'
  /* Priority levels */
  | 'low'
  | 'medium'
  | 'high'
  | 'urgent'
  /* Production types */
  | 'short_film'
  | 'feature'
  | 'series_episode'
  | 'music_video'
  | 'commercial';

const STATUS_CONFIG: Record<StatusKey, { label: string; className: string }> = {
  /* ── Production statuses ── */
  development:     { label: 'Development',     className: 'bg-[var(--accent-lavender)]/20 text-[var(--accent-lavender)] border-[var(--accent-lavender)]/30' },
  pre_production:  { label: 'Pre-production',  className: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] border-[var(--accent-blue)]/30' },
  production:      { label: 'Production',      className: 'bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] border-[var(--accent-amber)]/30' },
  post_production: { label: 'Post-production', className: 'bg-[var(--accent-rose)]/20 text-[var(--accent-rose)] border-[var(--accent-rose)]/30' },
  completed:       { label: 'Completed',       className: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },
  cancelled:       { label: 'Cancelled',       className: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)] border-[var(--text-muted)]/30' },

  /* ── Objective statuses ── */
  todo:            { label: 'To Do',           className: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)] border-[var(--text-muted)]/30' },
  in_progress:     { label: 'In Progress',     className: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] border-[var(--accent-blue)]/30' },
  done:            { label: 'Done',            className: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },

  /* ── Priority levels ── */
  low:             { label: 'Low',             className: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },
  medium:          { label: 'Medium',          className: 'bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] border-[var(--accent-amber)]/30' },
  high:            { label: 'High',            className: 'bg-[var(--accent-rose)]/20 text-[var(--accent-rose)] border-[var(--accent-rose)]/30' },
  urgent:          { label: 'Urgent',          className: 'bg-[var(--accent-rose)]/30 text-[var(--accent-rose)] border-[var(--accent-rose)]/40' },

  /* ── Production types ── */
  short_film:      { label: 'Short Film',      className: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] border-[var(--accent-blue)]/30' },
  feature:         { label: 'Feature',         className: 'bg-[var(--accent-lavender)]/20 text-[var(--accent-lavender)] border-[var(--accent-lavender)]/30' },
  series_episode:  { label: 'Series',          className: 'bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] border-[var(--accent-amber)]/30' },
  music_video:     { label: 'Music Video',     className: 'bg-[var(--accent-rose)]/20 text-[var(--accent-rose)] border-[var(--accent-rose)]/30' },
  commercial:      { label: 'Commercial',      className: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },
};

interface StatusPillProps {
  status: string;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const config = STATUS_CONFIG[status as StatusKey] ?? {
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

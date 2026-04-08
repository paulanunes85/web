'use client';

import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
  PlusCircleIcon,
  EditIcon,
  ArrowRightLeftIcon,
  UserPlusIcon,
  UserMinusIcon,
  MessageSquareIcon,
  LinkIcon,
  ActivityIcon,
  type LucideIcon,
} from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

export interface ActivityEntry {
  id: string;
  action: string;
  userId: string;
  userName?: string;
  details?: Record<string, unknown> | null;
  createdAt: Date | string;
}

interface ActivityLogProps {
  /** Full activity entries when available from the API. */
  activities?: ActivityEntry[];
  /** Fallback: objective creation date for simple mode. */
  createdAt?: Date | string;
  /** Fallback: objective last-update date for simple mode. */
  updatedAt?: Date | string;
  /** Current objective status for simple mode. */
  status?: string;
  /** Whether data is loading. */
  isLoading?: boolean;
}

/* ─── Action → icon / label mapping ────────────────────────────────────────── */

const ACTION_CONFIG: Record<
  string,
  { icon: LucideIcon; label: string; colorClass: string }
> = {
  objective_created: {
    icon: PlusCircleIcon,
    label: 'Objective created',
    colorClass: 'bg-[var(--accent-green)]/10 text-[var(--accent-green)]',
  },
  objective_updated: {
    icon: EditIcon,
    label: 'Objective updated',
    colorClass: 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
  },
  status_changed: {
    icon: ArrowRightLeftIcon,
    label: 'Status changed',
    colorClass: 'bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]',
  },
  assigned: {
    icon: UserPlusIcon,
    label: 'Member assigned',
    colorClass: 'bg-[var(--accent-lavender)]/10 text-[var(--accent-lavender)]',
  },
  unassigned: {
    icon: UserMinusIcon,
    label: 'Member unassigned',
    colorClass: 'bg-[var(--text-muted)]/10 text-[var(--text-muted)]',
  },
  comment_added: {
    icon: MessageSquareIcon,
    label: 'Comment added',
    colorClass: 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
  },
  link_added: {
    icon: LinkIcon,
    label: 'Link added',
    colorClass: 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
  },
  link_removed: {
    icon: LinkIcon,
    label: 'Link removed',
    colorClass: 'bg-[var(--text-muted)]/10 text-[var(--text-muted)]',
  },
};

const DEFAULT_CONFIG = {
  icon: ActivityIcon,
  label: 'Activity',
  colorClass: 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]',
};

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function formatActivityDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatShortDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getActionDescription(entry: ActivityEntry): string {
  const config = ACTION_CONFIG[entry.action];
  const details = (entry.details ?? {}) as Record<string, string>;
  const userName = entry.userName ?? 'Someone';

  switch (entry.action) {
    case 'objective_created':
      return `${userName} created this objective`;
    case 'objective_updated':
      return `${userName} updated this objective`;
    case 'status_changed':
      return details['newStatus']
        ? `${userName} changed status to ${details['newStatus'].replace('_', ' ')}`
        : `${userName} changed the status`;
    case 'assigned':
      return `${userName} assigned a member`;
    case 'unassigned':
      return `${userName} removed a member`;
    case 'comment_added':
      return `${userName} added a comment`;
    case 'link_added':
      return `${userName} added a link`;
    case 'link_removed':
      return `${userName} removed a link`;
    default:
      return config?.label ?? entry.action;
  }
}

/* ─── STATUS_LABELS for simple mode ────────────────────────────────────────── */

const STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

/* ─── Main Component ───────────────────────────────────────────────────────── */

export const ActivityLog = ({
  activities,
  createdAt,
  updatedAt,
  status,
  isLoading = false,
}: ActivityLogProps) => {
  if (isLoading) return <ActivityLogSkeleton />;

  /* ── Full activity list mode ─────────────────────────────────────────── */
  if (activities && activities.length > 0) {
    return (
      <ol className="relative space-y-0" role="list" aria-label="Activity log">
        {activities.map((entry, index) => {
          const config = ACTION_CONFIG[entry.action] ?? DEFAULT_CONFIG;
          const Icon = config.icon;
          const isLast = index === activities.length - 1;

          return (
            <li key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
              {/* Vertical timeline line */}
              {!isLast && (
                <span
                  className="absolute left-3.5 top-7 h-[calc(100%-12px)] w-px bg-[var(--border)]"
                  aria-hidden="true"
                />
              )}

              {/* Icon */}
              <div
                className={cn(
                  'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                  config.colorClass,
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-xs text-[var(--text-secondary)]">
                  {getActionDescription(entry)}
                </p>
                <time
                  className="text-xs text-[var(--text-muted)]"
                  dateTime={new Date(entry.createdAt).toISOString()}
                >
                  {formatActivityDate(entry.createdAt)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  /* ── Simple fallback mode (from objective data) ──────────────────────── */
  if (!createdAt) {
    return (
      <p className="text-xs italic text-[var(--text-muted)]">
        No activity recorded yet.
      </p>
    );
  }

  const simpleEntries: Array<{
    id: string;
    icon: LucideIcon;
    text: string;
    date: string;
    colorClass: string;
  }> = [];

  simpleEntries.push({
    id: 'created',
    icon: PlusCircleIcon,
    text: 'Objective created',
    date: formatShortDate(createdAt),
    colorClass: 'bg-[var(--accent-green)]/10 text-[var(--accent-green)]',
  });

  if (status && status !== 'todo') {
    simpleEntries.push({
      id: 'status',
      icon: ArrowRightLeftIcon,
      text: `Status: ${STATUS_LABELS[status] ?? status}`,
      date: updatedAt ? formatShortDate(updatedAt) : '',
      colorClass: 'bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]',
    });
  }

  if (
    updatedAt &&
    createdAt &&
    new Date(updatedAt).getTime() !== new Date(createdAt).getTime()
  ) {
    simpleEntries.push({
      id: 'updated',
      icon: EditIcon,
      text: 'Last updated',
      date: formatShortDate(updatedAt),
      colorClass: 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
    });
  }

  return (
    <ol className="relative space-y-0" role="list" aria-label="Activity log">
      {simpleEntries.map((entry, index) => {
        const Icon = entry.icon;
        const isLast = index === simpleEntries.length - 1;

        return (
          <li key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
            {!isLast && (
              <span
                className="absolute left-3.5 top-7 h-[calc(100%-12px)] w-px bg-[var(--border)]"
                aria-hidden="true"
              />
            )}

            <div
              className={cn(
                'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                entry.colorClass,
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-xs text-[var(--text-secondary)]">{entry.text}</p>
              {entry.date && (
                <p className="text-xs text-[var(--text-muted)]">{entry.date}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

export const ActivityLogSkeleton = () => {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
};

'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { useSocket } from '@/hooks/use-socket';
import { StatusPill } from '@/components/ui/status-pill';
import { EmptyState } from '@/components/ui/empty-state';
import { AvatarStack } from '@/components/ui/avatar-stack';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  CalendarDaysIcon,
  CircleIcon,
} from 'lucide-react';

interface ObjectiveListProps {
  productionId: string;
  departmentId: string;
}

const PRIORITY_CONFIG: Record<string, { label: string; className: string }> = {
  low:    { label: 'Low',    className: 'text-[var(--accent-green)]' },
  medium: { label: 'Medium', className: 'text-[var(--accent-blue)]' },
  high:   { label: 'High',   className: 'text-[var(--accent-amber)]' },
  urgent: { label: 'Urgent', className: 'text-[var(--accent-rose)]' },
};

function ObjectiveListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-7 w-7 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ObjectiveList({ productionId, departmentId }: ObjectiveListProps) {
  const { data: objectives, isLoading, refetch } = api.objective.list.useQuery({ productionId, departmentId });
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    const handler = () => {
      void refetch();
    };
    socket.on('objective:updated', handler);
    return () => {
      socket.off('objective:updated', handler);
    };
  }, [socket, refetch]);

  if (isLoading) {
    return <ObjectiveListSkeleton />;
  }

  if (!objectives?.length) {
    return (
      <EmptyState
        title="No objectives yet"
        description="Add an objective to track progress."
      />
    );
  }

  return (
    <ul className="space-y-2" role="list">
      {objectives.map((obj) => {
        const priorityCfg = PRIORITY_CONFIG[obj.priority] ?? PRIORITY_CONFIG['medium'];
        const assignees = obj.objectiveAssignees.map((a) => ({
          id: a.user.id,
          name: a.user.displayName,
          image: a.user.avatarUrl,
        }));

        const priorityClass = priorityCfg?.className ?? '';
        const priorityLabel = priorityCfg?.label ?? obj.priority;

        return (
          <li key={obj.id}>
            <Link
              href={`/productions/${productionId}/objectives/${obj.id}`}
              className={cn(
                'group flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm transition-colors hover:bg-[var(--bg-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2',
                obj.status === 'done' && 'bg-[var(--done-overlay)] opacity-60',
              )}
            >
              {/* Left side: priority dot + title + due date */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <CircleIcon
                  className={cn('h-3 w-3 shrink-0 fill-current', priorityClass)}
                  aria-label={`Priority: ${priorityLabel}`}
                />
                <span className="truncate text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                  {obj.title}
                </span>
                {obj.dueDate && (
                  <span className="hidden items-center gap-1 text-xs text-[var(--text-muted)] sm:inline-flex">
                    <CalendarDaysIcon className="h-3 w-3" aria-hidden="true" />
                    {new Date(obj.dueDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                )}
              </div>

              {/* Right side: avatars + status pill */}
              <div className="flex shrink-0 items-center gap-3 pl-4">
                {assignees.length > 0 && (
                  <AvatarStack users={assignees} max={3} size="sm" />
                )}
                <StatusPill status={obj.status} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

'use client';

import { useEffect } from 'react';
import { api } from '@/lib/trpc/client';
import { useSocket } from '@/hooks/use-socket';
import { StatusPill } from '@/components/ui/status-pill';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

interface ObjectiveListProps {
  productionId: string;
  departmentId: string;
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

  // productionId used for future room join expansion
  void productionId;

  if (isLoading) {
    return (
      <div className="py-8 text-center text-sm text-[var(--text-muted)]">Loading&hellip;</div>
    );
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
    <ul className="space-y-2">
      {objectives.map((obj) => (
        <li
          key={obj.id}
          className={cn(
            'flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm',
            obj.status === 'done' && 'bg-[var(--done-overlay)]',
          )}
        >
          <span className="text-[var(--text-primary)]">{obj.title}</span>
          <StatusPill status={obj.status} />
        </li>
      ))}
    </ul>
  );
}

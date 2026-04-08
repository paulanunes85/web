'use client';

import { api } from '@/lib/trpc/client';
import { Skeleton } from '@/components/ui/skeleton';

interface DepartmentProgressProps {
  productionId: string;
  departmentId: string;
  color?: string;
}

export const DepartmentProgress = ({
  productionId,
  departmentId,
  color,
}: DepartmentProgressProps) => {
  const { data: objectives, isLoading } = api.objective.list.useQuery({
    productionId,
    departmentId,
  });

  if (isLoading) {
    return <DepartmentProgressSkeleton />;
  }

  const total = objectives?.length ?? 0;
  const done = objectives?.filter((obj) => obj.status === 'done').length ?? 0;
  const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
  const fillColor = color ?? 'var(--accent-green)';

  if (total === 0) {
    return (
      <p className="text-xs text-[var(--text-muted)]">No objectives yet</p>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {/* ── Label row ── */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-secondary)]">
          {done} of {total} completed
        </span>
        <span className="font-medium tabular-nums text-[var(--text-secondary)]">
          {percentage}%
        </span>
      </div>

      {/* ── Progress bar ── */}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-tertiary)]"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${done} of ${total} objectives completed`}
      >
        <div
          className="h-full rounded-full transition-all duration-300 ease-in-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: fillColor,
          }}
        />
      </div>
    </div>
  );
};

export const DepartmentProgressSkeleton = () => {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-8" />
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  );
};

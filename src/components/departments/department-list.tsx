'use client';

import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DepartmentProgress,
  DepartmentProgressSkeleton,
} from '@/components/departments/department-progress';

interface DepartmentListProps {
  productionId: string;
}

export function DepartmentList({ productionId }: DepartmentListProps) {
  const { data: departments, isLoading } = api.department.list.useQuery({ productionId });

  if (isLoading) {
    return <DepartmentListSkeleton />;
  }

  if (!departments?.length) {
    return (
      <EmptyState
        title="No departments yet"
        description="Add a department to get started."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {departments.map((dept) => {
        const accentColor = dept.color ?? 'var(--accent-lavender)';

        return (
          <Link
            key={dept.id}
            href={`/productions/${productionId}/departments/${dept.id}`}
            className="flex flex-col overflow-hidden rounded-xl border border-l-4 border-[var(--border)] bg-[var(--bg-primary)] p-5 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2 focus-visible:outline-none"
            style={{ borderLeftColor: accentColor }}
          >
            <div className="mb-3 flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {dept.name}
              </h3>
            </div>

            <DepartmentProgress
              productionId={productionId}
              departmentId={dept.id}
              color={dept.color}
            />
          </Link>
        );
      })}
    </div>
  );
}

function DepartmentListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-xl border border-l-4 border-[var(--border)] border-l-[var(--bg-tertiary)] bg-[var(--bg-primary)] p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-4 w-28" />
          </div>
          <DepartmentProgressSkeleton />
        </div>
      ))}
    </div>
  );
}

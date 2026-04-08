'use client';

import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { EmptyState } from '@/components/ui/empty-state';

interface DepartmentListProps {
  productionId: string;
}

export function DepartmentList({ productionId }: DepartmentListProps) {
  const { data: departments, isLoading } = api.department.list.useQuery({ productionId });

  if (isLoading) {
    return (
      <div className="py-8 text-center text-sm text-[var(--text-muted)]">Loading&hellip;</div>
    );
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
      {departments.map((dept) => (
        <Link
          key={dept.id}
          href={`/productions/${productionId}/departments/${dept.id}`}
          className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-5 transition-shadow hover:shadow-md"
        >
          <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">{dept.name}</h3>
        </Link>
      ))}
    </div>
  );
}

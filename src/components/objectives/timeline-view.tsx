'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { StatusPill } from '@/components/ui/status-pill';
import { AvatarStack } from '@/components/ui/avatar-stack';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  CalendarDaysIcon,
  AlertTriangleIcon,
  ClockIcon,
} from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface TimelineViewProps {
  productionId: string;
}

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function formatDate(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatMonthYear(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === 'done') return false;
  const today = new Date().toISOString().split('T')[0]!;
  return dueDate < today;
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function TimelineView({ productionId }: TimelineViewProps) {
  const { data: objectives, isLoading: objsLoading } =
    api.objective.list.useQuery({ productionId });
  const { data: departments, isLoading: deptsLoading } =
    api.department.list.useQuery({ productionId });

  const isLoading = objsLoading || deptsLoading;

  /* ── Group objectives by department, then sort by dueDate ────────────── */
  const groupedByDepartment = useMemo(() => {
    if (!objectives || !departments) return [];

    const deptMap = new Map(departments.map((d) => [d.id, d]));

    // Build a map: departmentId → objectives[]
    const grouped = new Map<
      string,
      { department: typeof departments[number]; objectives: typeof objectives }
    >();

    // Also track unassigned objectives
    const unassigned: typeof objectives = [];

    for (const obj of objectives) {
      const depts = obj.objectiveDepartments;
      if (depts.length === 0) {
        unassigned.push(obj);
      } else {
        for (const od of depts) {
          const dept = deptMap.get(od.departmentId);
          if (!dept) continue;
          if (!grouped.has(dept.id)) {
            grouped.set(dept.id, { department: dept, objectives: [] });
          }
          grouped.get(dept.id)!.objectives.push(obj);
        }
      }
    }

    // Sort objectives within each group by dueDate (nulls last)
    const result = [...grouped.values()].map((group) => ({
      ...group,
      objectives: [...group.objectives].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }),
    }));

    // Sort groups by department sortOrder
    result.sort(
      (a, b) => (a.department.sortOrder ?? 0) - (b.department.sortOrder ?? 0),
    );

    // Add unassigned group at the end if needed
    if (unassigned.length > 0) {
      result.push({
        department: {
          id: '__unassigned__',
          productionId,
          name: 'Unassigned',
          color: '#6b7280',
          sortOrder: 9999,
          createdAt: new Date(),
        },
        objectives: [...unassigned].sort((a, b) => {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }),
      });
    }

    return result;
  }, [objectives, departments, productionId]);

  if (isLoading) return <TimelineSkeleton />;

  if (!objectives?.length) {
    return (
      <EmptyState
        title="No objectives yet"
        description="Create objectives with due dates to see them on the timeline."
      />
    );
  }

  return (
    <div className="space-y-8">
      {groupedByDepartment.map((group) => (
        <DepartmentTimelineSection
          key={group.department.id}
          department={group.department}
          objectives={group.objectives}
          productionId={productionId}
        />
      ))}
    </div>
  );
}

/* ─── Department Section ───────────────────────────────────────────────────── */

interface DepartmentTimelineSectionProps {
  department: {
    id: string;
    name: string;
    color: string;
    sortOrder: number;
  };
  objectives: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    dueDate: string | null;
    objectiveAssignees: Array<{
      user: { id: string; displayName: string; avatarUrl: string | null };
    }>;
  }>;
  productionId: string;
}

function DepartmentTimelineSection({
  department,
  objectives,
  productionId,
}: DepartmentTimelineSectionProps) {
  const accentColor = department.color ?? 'var(--accent-lavender)';

  /* ── Group objectives by month ───────────────────────────────────────── */
  const monthGroups = useMemo(() => {
    const groups: Array<{
      key: string;
      label: string;
      items: typeof objectives;
    }> = [];

    const noDue: typeof objectives = [];
    const byMonth = new Map<string, typeof objectives>();

    for (const obj of objectives) {
      if (!obj.dueDate) {
        noDue.push(obj);
        continue;
      }
      const monthKey = obj.dueDate.substring(0, 7); // "YYYY-MM"
      if (!byMonth.has(monthKey)) {
        byMonth.set(monthKey, []);
      }
      byMonth.get(monthKey)!.push(obj);
    }

    // Add month groups in chronological order
    const sortedMonths = [...byMonth.keys()].sort();
    for (const month of sortedMonths) {
      groups.push({
        key: month,
        label: formatMonthYear(`${month}-01`),
        items: byMonth.get(month)!,
      });
    }

    // Add no-due-date group at the end
    if (noDue.length > 0) {
      groups.push({
        key: '__no-due__',
        label: 'No due date',
        items: noDue,
      });
    }

    return groups;
  }, [objectives]);

  return (
    <section aria-labelledby={`dept-${department.id}`}>
      {/* Department header */}
      <div
        className="mb-3 flex items-center gap-2 border-b-2 pb-2"
        style={{ borderBottomColor: accentColor }}
      >
        <span
          className="inline-block h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
        <h2
          id={`dept-${department.id}`}
          className="text-sm font-semibold text-[var(--text-primary)]"
        >
          {department.name}
        </h2>
        <span className="text-xs text-[var(--text-muted)]">
          ({objectives.length} {objectives.length === 1 ? 'objective' : 'objectives'})
        </span>
      </div>

      {/* Month groups */}
      <div className="space-y-4 pl-2">
        {monthGroups.map((group) => (
          <div key={group.key}>
            {/* Month label */}
            <div className="mb-2 flex items-center gap-2">
              <CalendarDaysIcon
                className="h-3.5 w-3.5 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <span className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                {group.label}
              </span>
            </div>

            {/* Objectives list */}
            <ul className="space-y-1.5 border-l-2 border-[var(--border)] pl-4" role="list">
              {group.items.map((obj) => {
                const overdue = isOverdue(obj.dueDate, obj.status);
                const assignees = obj.objectiveAssignees.map((a) => ({
                  id: a.user.id,
                  name: a.user.displayName,
                  image: a.user.avatarUrl,
                }));

                return (
                  <li key={obj.id}>
                    <Link
                      href={`/productions/${productionId}/objectives/${obj.id}`}
                      className={cn(
                        'group/item flex items-center justify-between gap-3 rounded-lg border bg-[var(--bg-primary)] px-3 py-2 text-sm transition-colors',
                        'hover:bg-[var(--bg-secondary)]',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2',
                        'min-h-[44px]',
                        overdue
                          ? 'border-[var(--accent-rose)]/40'
                          : 'border-[var(--border)]',
                        obj.status === 'done' && 'opacity-60',
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="truncate text-[var(--text-primary)] group-hover/item:text-[var(--accent-blue)]">
                          {obj.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {obj.dueDate && (
                          <span
                            className={cn(
                              'hidden items-center gap-1 text-xs sm:inline-flex',
                              overdue
                                ? 'font-medium text-[var(--accent-rose)]'
                                : 'text-[var(--text-muted)]',
                            )}
                          >
                            {overdue ? (
                              <AlertTriangleIcon
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            ) : (
                              <ClockIcon className="h-3 w-3" aria-hidden="true" />
                            )}
                            {formatDate(obj.dueDate)}
                          </span>
                        )}
                        {assignees.length > 0 && (
                          <AvatarStack users={assignees} max={2} size="sm" />
                        )}
                        <StatusPill status={obj.status} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

function TimelineSkeleton() {
  return (
    <div className="space-y-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i}>
          <div className="mb-3 flex items-center gap-2 border-b-2 border-[var(--bg-tertiary)] pb-2">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="space-y-1.5 pl-6">
            {Array.from({ length: 4 }).map((_, j) => (
              <Skeleton key={j} className="h-11 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

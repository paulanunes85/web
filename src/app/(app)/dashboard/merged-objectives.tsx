'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { StatusPill } from '@/components/ui/status-pill';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { CalendarDaysIcon, CircleIcon, ClipboardListIcon } from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface MergedObjectivesProps {
  productionId: string;
}

interface DepartmentGroup {
  departmentId: string;
  departmentName: string;
  departmentColor: string;
  objectives: GroupedObjective[];
}

interface GroupedObjective {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  productionId: string;
}

/* ─── Priority config ──────────────────────────────────────────────────────── */

const PRIORITY_CONFIG: Record<string, { label: string; className: string }> = {
  low:    { label: 'Low',    className: 'text-[var(--accent-green)]' },
  medium: { label: 'Medium', className: 'text-[var(--accent-blue)]' },
  high:   { label: 'High',   className: 'text-[var(--accent-amber)]' },
  urgent: { label: 'Urgent', className: 'text-[var(--accent-rose)]' },
};

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

function MergedObjectivesSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, g) => (
        <div key={g} className="space-y-2">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 3 }).map((_, i) => (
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
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ─── Objective Row ────────────────────────────────────────────────────────── */

interface ObjectiveRowProps {
  objective: GroupedObjective;
}

function ObjectiveRow({ objective }: ObjectiveRowProps) {
  const priorityCfg = PRIORITY_CONFIG[objective.priority] ?? PRIORITY_CONFIG['medium']!;
  const isOverdue =
    objective.dueDate &&
    objective.dueDate < new Date().toISOString().split('T')[0]! &&
    objective.status !== 'done';

  return (
    <Link
      href={`/productions/${objective.productionId}/objectives/${objective.id}`}
      className={cn(
        'group flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm transition-colors hover:bg-[var(--bg-secondary)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2',
        objective.status === 'done' && 'bg-[var(--done-overlay)] opacity-60',
      )}
    >
      {/* Left: priority dot + title + due date */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <CircleIcon
          className={cn('h-3 w-3 shrink-0 fill-current', priorityCfg.className)}
          aria-label={`Priority: ${priorityCfg.label}`}
        />
        <span className="truncate text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
          {objective.title}
        </span>
        {objective.dueDate && (
          <span
            className={cn(
              'hidden items-center gap-1 text-xs sm:inline-flex',
              isOverdue ? 'font-medium text-[var(--accent-rose)]' : 'text-[var(--text-muted)]',
            )}
          >
            <CalendarDaysIcon className="h-3 w-3" aria-hidden="true" />
            {new Date(objective.dueDate + 'T00:00:00').toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        )}
      </div>

      {/* Right: status pill */}
      <div className="flex shrink-0 items-center gap-3 pl-4">
        <StatusPill status={objective.status} />
      </div>
    </Link>
  );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function MergedObjectives({ productionId }: MergedObjectivesProps) {
  const { data: me, isLoading: meLoading } = api.user.me.useQuery();
  const { data: objectives, isLoading: objectivesLoading } = api.objective.list.useQuery({
    productionId,
  });

  const isLoading = meLoading || objectivesLoading;

  /* Filter to only objectives the user is assigned to, then group by department */
  const departmentGroups = useMemo<DepartmentGroup[]>(() => {
    if (!me || !objectives) return [];

    const myObjectives = objectives.filter((obj) =>
      obj.objectiveAssignees.some((a) => a.user.id === me.id),
    );

    const groupMap = new Map<string, DepartmentGroup>();

    for (const obj of myObjectives) {
      const departments = obj.objectiveDepartments;
      if (departments.length === 0) {
        // Uncategorized objectives
        const key = '__uncategorized__';
        if (!groupMap.has(key)) {
          groupMap.set(key, {
            departmentId: key,
            departmentName: 'Uncategorized',
            departmentColor: 'var(--text-muted)',
            objectives: [],
          });
        }
        groupMap.get(key)!.objectives.push({
          id: obj.id,
          title: obj.title,
          status: obj.status,
          priority: obj.priority,
          dueDate: obj.dueDate,
          productionId: obj.productionId,
        });
      } else {
        for (const od of departments) {
          const dept = od.department;
          if (!groupMap.has(dept.id)) {
            groupMap.set(dept.id, {
              departmentId: dept.id,
              departmentName: dept.name,
              departmentColor: dept.color ?? 'var(--accent-lavender)',
              objectives: [],
            });
          }
          groupMap.get(dept.id)!.objectives.push({
            id: obj.id,
            title: obj.title,
            status: obj.status,
            priority: obj.priority,
            dueDate: obj.dueDate,
            productionId: obj.productionId,
          });
        }
      }
    }

    return Array.from(groupMap.values()).sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName),
    );
  }, [me, objectives]);

  if (isLoading) return <MergedObjectivesSkeleton />;

  if (departmentGroups.length === 0) {
    return (
      <EmptyState
        title="No tasks assigned to you"
        description="When objectives are assigned to you, they'll appear here across all departments."
      />
    );
  }

  const totalTasks = departmentGroups.reduce((sum, g) => sum + g.objectives.length, 0);
  const doneTasks = departmentGroups.reduce(
    (sum, g) => sum + g.objectives.filter((o) => o.status === 'done').length,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Summary line */}
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <ClipboardListIcon className="h-4 w-4" aria-hidden="true" />
        <span>
          {doneTasks} of {totalTasks} task{totalTasks !== 1 ? 's' : ''} completed
        </span>
      </div>

      {/* Department groups */}
      {departmentGroups.map((group) => (
        <div key={group.departmentId} className="space-y-2">
          {/* Department header */}
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: group.departmentColor }}
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {group.departmentName}
            </h3>
            <span className="text-xs tabular-nums text-[var(--text-muted)]">
              ({group.objectives.length})
            </span>
          </div>

          {/* Objective list */}
          <ul role="list" className="space-y-1.5">
            {group.objectives.map((obj) => (
              <li key={`${group.departmentId}-${obj.id}`}>
                <ObjectiveRow objective={obj} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

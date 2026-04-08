'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { api } from '@/lib/trpc/client';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { AlertTriangleIcon, UsersIcon } from 'lucide-react';
import { DashboardTabs } from './dashboard-tabs';
import type { RouterOutputs } from '@cineboard/api';

/* ─── Types ────────────────────────────────────────────────────────────────── */

type Production = RouterOutputs['production']['list'][number];

interface DashboardViewProps {
  productions: Production[];
}

interface DepartmentStats {
  total: number;
  done: number;
  overdue: number;
  memberCount: number;
}

/* ─── Dashboard View (top-level) ───────────────────────────────────────────── */

export function DashboardView({ productions }: DashboardViewProps) {
  const [selectedProductionId, setSelectedProductionId] = useState(
    productions[0]!.id,
  );
  const showSelector = productions.length > 1;

  const selectedProduction = productions.find(
    (p) => p.id === selectedProductionId,
  );

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Dashboard
          </h1>
          {!showSelector && selectedProduction && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {selectedProduction.title}
            </p>
          )}
        </div>

        {showSelector && (
          <Select
            value={selectedProductionId}
            onValueChange={(val) => { if (val) setSelectedProductionId(val); }}
          >
            <SelectTrigger className="w-64" aria-label="Select production">
              <SelectValue placeholder="Select production" />
            </SelectTrigger>
            <SelectContent>
              {productions.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <ProductionDashboard
        key={selectedProductionId}
        productionId={selectedProductionId}
      />
    </div>
  );
}

/* ─── Production Dashboard (fetches department + objective data) ───────────── */

function ProductionDashboard({ productionId }: { productionId: string }) {
  const { data: departments, isLoading: deptsLoading } =
    api.department.list.useQuery({ productionId });
  const { data: objectives, isLoading: objsLoading } =
    api.objective.list.useQuery({ productionId });

  const isLoading = deptsLoading || objsLoading;

  const departmentStats = useMemo(() => {
    if (!departments || !objectives) return [];

    const today = new Date().toISOString().split('T')[0]!;

    return departments.map((dept) => {
      const deptObjectives = objectives.filter((obj) =>
        obj.objectiveDepartments.some((od) => od.departmentId === dept.id),
      );

      const total = deptObjectives.length;
      const done = deptObjectives.filter((o) => o.status === 'done').length;
      const overdue = deptObjectives.filter(
        (o) => o.dueDate && o.dueDate < today && o.status !== 'done',
      ).length;

      const memberIds = new Set<string>();
      for (const obj of deptObjectives) {
        for (const a of obj.objectiveAssignees) {
          memberIds.add(a.user.id);
        }
      }

      return {
        department: dept,
        stats: { total, done, overdue, memberCount: memberIds.size } satisfies DepartmentStats,
      };
    });
  }, [departments, objectives]);

  /* ── Summary stats ────────────────────────────────────────────────────── */
  const summary = useMemo(() => {
    if (!objectives) return null;
    const today = new Date().toISOString().split('T')[0]!;
    const total = objectives.length;
    const done = objectives.filter((o) => o.status === 'done').length;
    const inProgress = objectives.filter((o) => o.status === 'in_progress').length;
    const overdue = objectives.filter(
      (o) => o.dueDate && o.dueDate < today && o.status !== 'done',
    ).length;
    return { total, done, inProgress, overdue };
  }, [objectives]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Summary skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        {/* Cards skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <DashboardDepartmentCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!departments?.length) {
    return (
      <EmptyState
        title="No departments yet"
        description="Add departments to your production to track progress."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      {summary && summary.total > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Total Objectives"
            value={summary.total}
            colorClass="text-[var(--text-primary)]"
          />
          <SummaryCard
            label="Completed"
            value={summary.done}
            colorClass="text-[var(--accent-green)]"
          />
          <SummaryCard
            label="In Progress"
            value={summary.inProgress}
            colorClass="text-[var(--accent-blue)]"
          />
          <SummaryCard
            label="Overdue"
            value={summary.overdue}
            colorClass="text-[var(--accent-rose)]"
          />
        </div>
      )}

      {/* Tabbed content: Departments & My Tasks */}
      <DashboardTabs productionId={productionId}>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Departments
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departmentStats.map(({ department, stats }) => (
              <DashboardDepartmentCard
                key={department.id}
                productionId={productionId}
                departmentId={department.id}
                departmentName={department.name}
                departmentColor={department.color}
                stats={stats}
              />
            ))}
          </div>
        </div>
      </DashboardTabs>
    </div>
  );
}

/* ─── Summary Card ─────────────────────────────────────────────────────────── */

function SummaryCard({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: number;
  colorClass: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
        {label}
      </p>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', colorClass)}>
        {value}
      </p>
    </div>
  );
}

/* ─── Department Card ──────────────────────────────────────────────────────── */

interface DashboardDepartmentCardProps {
  productionId: string;
  departmentId: string;
  departmentName: string;
  departmentColor: string | null;
  stats: DepartmentStats;
}

function DashboardDepartmentCard({
  productionId,
  departmentId,
  departmentName,
  departmentColor,
  stats,
}: DashboardDepartmentCardProps) {
  const accentColor = departmentColor ?? 'var(--accent-lavender)';
  const percentage =
    stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <Link
      href={`/productions/${productionId}/departments/${departmentId}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-l-4 border-[var(--border)] bg-[var(--bg-primary)] p-5 transition-shadow hover:shadow-md',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2',
      )}
      style={{ borderLeftColor: accentColor }}
      aria-label={`${departmentName} — ${stats.done} of ${stats.total} objectives done${stats.overdue > 0 ? `, ${stats.overdue} overdue` : ''}`}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-2">
        <span
          className="inline-block h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
        <h3 className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
          {departmentName}
        </h3>
      </div>

      {/* Progress */}
      {stats.total > 0 ? (
        <div className="mb-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">
              {stats.done} of {stats.total} completed
            </span>
            <span className="font-medium tabular-nums text-[var(--text-secondary)]">
              {percentage}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-tertiary)]"
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${stats.done} of ${stats.total} objectives completed`}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-in-out"
              style={{ width: `${percentage}%`, backgroundColor: accentColor }}
            />
          </div>
        </div>
      ) : (
        <p className="mb-4 text-xs text-[var(--text-muted)]">No objectives yet</p>
      )}

      {/* Footer stats */}
      <div className="mt-auto flex items-center gap-4 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1">
          <UsersIcon className="h-3 w-3" aria-hidden="true" />
          {stats.memberCount} {stats.memberCount === 1 ? 'member' : 'members'}
        </span>
        {stats.overdue > 0 && (
          <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-rose)]">
            <AlertTriangleIcon className="h-3 w-3" aria-hidden="true" />
            {stats.overdue} overdue
          </span>
        )}
      </div>
    </Link>
  );
}

/* ─── Skeletons ────────────────────────────────────────────────────────────── */

function DashboardDepartmentCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-l-4 border-[var(--border)] border-l-[var(--bg-tertiary)] bg-[var(--bg-primary)] p-5">
      <div className="mb-4 flex items-center gap-2">
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="mb-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-8" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <div className="mt-auto flex items-center gap-4">
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

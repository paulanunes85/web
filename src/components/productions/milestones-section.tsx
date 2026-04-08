'use client';

import { useState, useCallback } from 'react';
import { api } from '@/lib/trpc/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { PlusIcon, CalendarDaysIcon, FlagTriangleRightIcon } from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface MilestonesSectionProps {
  productionId: string;
}

type MilestoneStatus = 'completed' | 'overdue' | 'upcoming';

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function getMilestoneStatus(completed: boolean, dueDate: string | null): MilestoneStatus {
  if (completed) return 'completed';
  if (dueDate) {
    const today = new Date().toISOString().split('T')[0]!;
    if (dueDate < today) return 'overdue';
  }
  return 'upcoming';
}

const STATUS_STYLES: Record<MilestoneStatus, { dot: string; text: string }> = {
  completed: {
    dot: 'bg-[var(--accent-green)]',
    text: 'text-[var(--text-muted)] line-through',
  },
  overdue: {
    dot: 'bg-[var(--accent-rose)]',
    text: 'text-[var(--text-primary)]',
  },
  upcoming: {
    dot: 'bg-[var(--accent-blue)]',
    text: 'text-[var(--text-primary)]',
  },
};

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

function MilestonesSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Skeleton className="h-5 w-24" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-4 w-4 rounded-[4px]" />
              <Skeleton className="h-4 w-full max-w-[180px]" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Inline Add Form ──────────────────────────────────────────────────────── */

interface AddMilestoneFormProps {
  onSubmit: (title: string, dueDate?: string) => void;
  onCancel: () => void;
  isPending: boolean;
}

function AddMilestoneForm({ onSubmit, onCancel, isPending }: AddMilestoneFormProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit(trimmed, dueDate || undefined);
    setTitle('');
    setDueDate('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Separator />
      <div className="space-y-2">
        <Input
          placeholder="Milestone title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="New milestone title"
          autoFocus
          className="text-sm"
        />
        <Input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date (optional)"
          className="text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={!title.trim() || isPending}
          aria-label="Add milestone"
        >
          {isPending ? 'Adding…' : 'Add'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          aria-label="Cancel adding milestone"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

/* ─── Milestone Row ────────────────────────────────────────────────────────── */

interface MilestoneRowProps {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string | null;
  onToggle: (id: string, completed: boolean) => void;
  isUpdating: boolean;
}

function MilestoneRow({ id, title, completed, dueDate, onToggle, isUpdating }: MilestoneRowProps) {
  const status = getMilestoneStatus(completed, dueDate);
  const styles = STATUS_STYLES[status];

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[var(--bg-secondary)]',
        isUpdating && 'opacity-60',
      )}
    >
      {/* Color indicator dot */}
      <span
        className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', styles.dot)}
        aria-hidden="true"
      />

      {/* Checkbox */}
      <Checkbox
        checked={completed}
        onCheckedChange={(checked) => onToggle(id, checked as boolean)}
        disabled={isUpdating}
        aria-label={`Mark "${title}" as ${completed ? 'incomplete' : 'complete'}`}
        className="mt-0.5 shrink-0"
      />

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm leading-snug', styles.text)}>
          {title}
        </p>
        {dueDate && (
          <span
            className={cn(
              'mt-0.5 inline-flex items-center gap-1 text-xs',
              status === 'overdue'
                ? 'font-medium text-[var(--accent-rose)]'
                : 'text-[var(--text-muted)]',
            )}
          >
            <CalendarDaysIcon className="h-3 w-3" aria-hidden="true" />
            {new Date(dueDate + 'T00:00:00').toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
            {status === 'overdue' && (
              <span className="sr-only"> (overdue)</span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function MilestonesSection({ productionId }: MilestonesSectionProps) {
  const { data: milestones, isLoading } = api.milestone.list.useQuery({ productionId });
  const utils = api.useUtils();

  const [showForm, setShowForm] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const createMutation = api.milestone.create.useMutation({
    onSuccess: () => {
      void utils.milestone.list.invalidate({ productionId });
      setShowForm(false);
    },
  });

  const updateMutation = api.milestone.update.useMutation({
    onSuccess: () => {
      void utils.milestone.list.invalidate({ productionId });
      setUpdatingId(null);
    },
    onError: () => {
      setUpdatingId(null);
    },
  });

  const handleToggle = useCallback(
    (id: string, completed: boolean) => {
      setUpdatingId(id);
      updateMutation.mutate({ id, productionId, completed });
    },
    [productionId, updateMutation],
  );

  const handleCreate = useCallback(
    (title: string, dueDate?: string) => {
      createMutation.mutate({
        productionId,
        title,
        dueDate,
        sortOrder: milestones?.length ?? 0,
      });
    },
    [productionId, milestones?.length, createMutation],
  );

  if (isLoading) return <MilestonesSkeleton />;

  const completedCount = milestones?.filter((m) => m.completed).length ?? 0;
  const totalCount = milestones?.length ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlagTriangleRightIcon className="h-4 w-4 text-[var(--accent-lavender)]" aria-hidden="true" />
          <span>Milestones</span>
          {totalCount > 0 && (
            <span className="ml-auto text-xs font-normal tabular-nums text-[var(--text-muted)]">
              {completedCount}/{totalCount}
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent>
        {totalCount === 0 && !showForm ? (
          <EmptyState
            title="No milestones yet"
            description="Add milestones to track production progress."
            className="border-none bg-transparent py-8"
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowForm(true)}
                aria-label="Add first milestone"
              >
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
                Add milestone
              </Button>
            }
          />
        ) : (
          <div className="space-y-1">
            {/* Progress bar */}
            {totalCount > 0 && (
              <div className="mb-3">
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-tertiary)]"
                  role="progressbar"
                  aria-valuenow={completedCount}
                  aria-valuemin={0}
                  aria-valuemax={totalCount}
                  aria-label={`${completedCount} of ${totalCount} milestones completed`}
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent-green)] transition-all duration-300 ease-in-out"
                    style={{
                      width: `${totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Milestone list */}
            <ul role="list" className="space-y-0.5">
              {milestones?.map((milestone) => (
                <li key={milestone.id}>
                  <MilestoneRow
                    id={milestone.id}
                    title={milestone.title}
                    completed={milestone.completed}
                    dueDate={milestone.dueDate}
                    onToggle={handleToggle}
                    isUpdating={updatingId === milestone.id}
                  />
                </li>
              ))}
            </ul>

            {/* Inline add form or add button */}
            {showForm ? (
              <AddMilestoneForm
                onSubmit={handleCreate}
                onCancel={() => setShowForm(false)}
                isPending={createMutation.isPending}
              />
            ) : (
              <div className="pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowForm(true)}
                  className="w-full justify-start text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Add milestone"
                >
                  <PlusIcon className="h-4 w-4" aria-hidden="true" />
                  Add milestone
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

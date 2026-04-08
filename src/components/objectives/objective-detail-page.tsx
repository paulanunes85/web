'use client';

import { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { api } from '@/lib/trpc/client';
import { useSocket } from '@/hooks/use-socket';
import { StatusPill } from '@/components/ui/status-pill';
import { AvatarStack } from '@/components/ui/avatar-stack';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  InfoIcon,
  LinkIcon,
  MessageSquareIcon,
  ActivityIcon,
  UserPlusIcon,
  UserMinusIcon,
  PlayIcon,
  CheckCircle2Icon,
  CircleIcon,
  ExternalLinkIcon,
} from 'lucide-react';
import type { ObjectiveStatus, ObjectivePriority } from '@cineboard/validators';

/* ─── Config Maps ──────────────────────────────────────────────────────────── */

const PRIORITY_CONFIG: Record<ObjectivePriority, { label: string; dotClass: string; badgeClass: string }> = {
  low:    { label: 'Low',    dotClass: 'text-[var(--accent-green)]',    badgeClass: 'bg-[var(--accent-green)]/20 text-[var(--accent-green)] border-[var(--accent-green)]/30' },
  medium: { label: 'Medium', dotClass: 'text-[var(--accent-blue)]',     badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)] border-[var(--accent-blue)]/30' },
  high:   { label: 'High',   dotClass: 'text-[var(--accent-amber)]',    badgeClass: 'bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] border-[var(--accent-amber)]/30' },
  urgent: { label: 'Urgent', dotClass: 'text-[var(--accent-rose)]',     badgeClass: 'bg-[var(--accent-rose)]/20 text-[var(--accent-rose)] border-[var(--accent-rose)]/30' },
};

const STATUS_TRANSITIONS: Record<ObjectiveStatus, { next: ObjectiveStatus; label: string; icon: typeof PlayIcon }> = {
  todo:        { next: 'in_progress', label: 'Start Progress', icon: PlayIcon },
  in_progress: { next: 'done',        label: 'Mark Done',      icon: CheckCircle2Icon },
  done:        { next: 'todo',        label: 'Reopen',         icon: CircleIcon },
};

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface ObjectiveDetailPageProps {
  productionId: string;
  objectiveId: string;
}

/* ─── Loading Skeleton ─────────────────────────────────────────────────────── */

function ObjectiveDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <Skeleton className="mb-6 h-5 w-40" />
      <div className="mb-6 flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-80" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function ObjectiveDetailPage({ productionId, objectiveId }: ObjectiveDetailPageProps) {
  const session = useSession();
  const currentUserId = session.data?.user?.id;

  const {
    data: objective,
    isLoading,
    error,
    refetch,
  } = api.objective.byId.useQuery({ id: objectiveId, productionId });

  const socket = useSocket();
  const utils = api.useUtils();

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

  /* ── Mutations ────────────────────────────────────────────────────────── */

  const updateStatusMutation = api.objective.updateStatus.useMutation({
    onSuccess: () => {
      void utils.objective.byId.invalidate({ id: objectiveId, productionId });
      void utils.objective.list.invalidate();
    },
  });

  const assignMutation = api.objective.assignUser.useMutation({
    onSuccess: () => {
      void utils.objective.byId.invalidate({ id: objectiveId, productionId });
      void utils.objective.list.invalidate();
    },
  });

  const unassignMutation = api.objective.unassignUser.useMutation({
    onSuccess: () => {
      void utils.objective.byId.invalidate({ id: objectiveId, productionId });
      void utils.objective.list.invalidate();
    },
  });

  /* ── Handlers ─────────────────────────────────────────────────────────── */

  const handleStatusTransition = useCallback(
    (newStatus: ObjectiveStatus) => {
      updateStatusMutation.mutate({ id: objectiveId, status: newStatus });
    },
    [objectiveId, updateStatusMutation],
  );

  const isCurrentUserAssigned =
    objective?.objectiveAssignees.some((a) => a.userId === currentUserId) ?? false;

  const handleToggleAssignment = useCallback(() => {
    if (!currentUserId) return;
    if (isCurrentUserAssigned) {
      unassignMutation.mutate({ objectiveId, userId: currentUserId, productionId });
    } else {
      assignMutation.mutate({ objectiveId, userId: currentUserId, productionId });
    }
  }, [
    currentUserId,
    isCurrentUserAssigned,
    objectiveId,
    productionId,
    assignMutation,
    unassignMutation,
  ]);

  /* ── Loading / Error States ───────────────────────────────────────────── */

  if (isLoading) return <ObjectiveDetailSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <EmptyState
          title="Objective not found"
          description="This objective may have been removed or you don't have access."
          action={
            <Link href={`/productions/${productionId}`}>
              <Button variant="outline" size="sm">
                <ArrowLeftIcon data-icon="inline-start" className="h-4 w-4" aria-hidden="true" />
                Back to Production
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (!objective) return null;

  /* ── Derived Data ─────────────────────────────────────────────────────── */

  const status = objective.status as ObjectiveStatus;
  const priority = objective.priority as ObjectivePriority;
  const priorityCfg = PRIORITY_CONFIG[priority];
  const transition = STATUS_TRANSITIONS[status];
  const TransitionIcon = transition.icon;

  const assignees = objective.objectiveAssignees.map((a) => ({
    id: a.user.id,
    name: a.user.displayName,
    image: a.user.avatarUrl,
  }));

  const departments = objective.objectiveDepartments.map((od) => od.department);
  const links = objective.objectiveLinks;
  const comments = objective.comments;

  const formattedDueDate = objective.dueDate
    ? new Date(objective.dueDate).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  /* ── Render ───────────────────────────────────────────────────────────── */

  return (
    <div className="mx-auto max-w-4xl p-6">
      {/* Back link */}
      <Link
        href={
          departments.length > 0
            ? `/productions/${productionId}/departments/${departments[0]!.id}`
            : `/productions/${productionId}`
        }
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2 rounded"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        Back to checklist
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            {objective.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={status} />
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                priorityCfg.badgeClass,
              )}
            >
              {priorityCfg.label} Priority
            </span>
            {formattedDueDate && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <CalendarDaysIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {formattedDueDate}
              </span>
            )}
          </div>
        </div>

        {/* Status transition button */}
        <Button
          variant={status === 'done' ? 'outline' : 'default'}
          size="lg"
          className="min-h-[44px] shrink-0"
          disabled={updateStatusMutation.isPending}
          onClick={() => handleStatusTransition(transition.next)}
          aria-label={`Change status to ${transition.next.replace('_', ' ')}`}
        >
          <TransitionIcon data-icon="inline-start" className="h-4 w-4" aria-hidden="true" />
          {updateStatusMutation.isPending ? 'Updating…' : transition.label}
        </Button>
      </div>

      {/* Content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {objective.description ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                  {objective.description}
                </p>
              ) : (
                <p className="text-sm italic text-[var(--text-muted)]">No description provided.</p>
              )}
            </CardContent>
          </Card>

          {/* Links */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                Links
              </CardTitle>
            </CardHeader>
            <CardContent>
              {status !== 'done' && (
                <div className="mb-3 flex items-start gap-2 rounded-lg bg-[var(--accent-blue)]/10 px-3 py-2 text-xs text-[var(--accent-blue)]">
                  <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <p>Full link details are available after the objective is marked as done.</p>
                </div>
              )}
              {links.length > 0 ? (
                <ul className="space-y-2" role="list">
                  {links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-3 rounded-lg border border-[var(--border)] p-3 text-sm transition-colors hover:bg-[var(--bg-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
                      >
                        <ExternalLinkIcon
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-blue)]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                            {link.label || link.url}
                          </span>
                          {link.description && (
                            <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                              {link.description}
                            </p>
                          )}
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm italic text-[var(--text-muted)]">No links added yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquareIcon
                  className="h-4 w-4 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                Comments
                {comments.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {comments.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {comments.length > 0 ? (
                <ul className="space-y-4" role="list">
                  {comments.map((comment) => (
                    <li key={comment.id} className="flex gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-blue)] text-xs font-medium text-white"
                        title={comment.user.displayName}
                      >
                        {comment.user.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={comment.user.avatarUrl}
                            alt={comment.user.displayName}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          comment.user.displayName[0]?.toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-medium text-[var(--text-primary)]">
                            {comment.user.displayName}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            {new Date(comment.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                          {comment.content}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm italic text-[var(--text-muted)]">No comments yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6">
          {/* Assignees */}
          <Card>
            <CardHeader>
              <CardTitle>Assignees</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {assignees.length > 0 ? (
                <div className="space-y-3">
                  <AvatarStack users={assignees} max={6} size="md" />
                  <div className="space-y-1">
                    {objective.objectiveAssignees.map((a) => (
                      <p key={a.userId} className="text-sm text-[var(--text-secondary)]">
                        {a.user.displayName}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm italic text-[var(--text-muted)]">No one assigned.</p>
              )}

              <Separator />

              {currentUserId && (
                <Button
                  variant={isCurrentUserAssigned ? 'outline' : 'secondary'}
                  size="sm"
                  className="min-h-[44px] w-full"
                  disabled={assignMutation.isPending || unassignMutation.isPending}
                  onClick={handleToggleAssignment}
                  aria-label={isCurrentUserAssigned ? 'Unassign yourself' : 'Assign yourself'}
                >
                  {isCurrentUserAssigned ? (
                    <>
                      <UserMinusIcon data-icon="inline-start" className="h-4 w-4" aria-hidden="true" />
                      Unassign Me
                    </>
                  ) : (
                    <>
                      <UserPlusIcon data-icon="inline-start" className="h-4 w-4" aria-hidden="true" />
                      Assign Me
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Departments */}
          <Card>
            <CardHeader>
              <CardTitle>Departments</CardTitle>
            </CardHeader>
            <CardContent>
              {departments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {departments.map((dept) => (
                    <Link
                      key={dept.id}
                      href={`/productions/${productionId}/departments/${dept.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: dept.color }}
                        aria-hidden="true"
                      />
                      {dept.name}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm italic text-[var(--text-muted)]">No departments assigned.</p>
              )}
            </CardContent>
          </Card>

          {/* Activity Log */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ActivityIcon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-xs text-[var(--text-muted)]">
                <p>
                  Created{' '}
                  {new Date(objective.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
                {objective.updatedAt !== objective.createdAt && (
                  <p>
                    Last updated{' '}
                    {new Date(objective.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

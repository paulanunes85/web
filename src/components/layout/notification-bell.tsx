'use client';

import { useCallback } from 'react';
import { api } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  BellIcon,
  CheckCheckIcon,
  MessageSquareIcon,
  UserPlusIcon,
  ArrowRightLeftIcon,
  AtSignIcon,
  ShareIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─── Notification type → icon / label mapping ─────────────────────────────── */

const NOTIFICATION_TYPE_CONFIG: Record<
  string,
  { icon: typeof BellIcon; label: string }
> = {
  status_change: { icon: ArrowRightLeftIcon, label: 'Status changed' },
  mention: { icon: AtSignIcon, label: 'Mention' },
  comment: { icon: MessageSquareIcon, label: 'New comment' },
  shared_objective: { icon: ShareIcon, label: 'Shared objective' },
  assignment: { icon: UserPlusIcon, label: 'Assignment' },
};

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function formatTimeAgo(date: Date | string): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diffSeconds = Math.floor((now - then) / 1000);

  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function getNotificationMessage(
  type: string,
  payload: Record<string, unknown> | null | undefined,
): string {
  const p = (payload ?? {}) as Record<string, string>;
  switch (type) {
    case 'status_change':
      return p['message'] ?? `Status changed to ${p['newStatus'] ?? 'unknown'}`;
    case 'mention':
      return p['message'] ?? 'You were mentioned in a comment';
    case 'comment':
      return p['message'] ?? 'A new comment was added';
    case 'shared_objective':
      return p['message'] ?? 'An objective was shared with you';
    case 'assignment':
      return p['message'] ?? 'You were assigned to an objective';
    default:
      return p['message'] ?? 'New notification';
  }
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function NotificationBell() {
  const utils = api.useUtils();

  const { data, isLoading } = api.notification.list.useQuery(
    { limit: 20 },
    { refetchInterval: 30_000 },
  );

  const markReadMutation = api.notification.markRead.useMutation({
    onSuccess: () => {
      void utils.notification.list.invalidate();
    },
  });

  const markAllReadMutation = api.notification.markAllRead.useMutation({
    onSuccess: () => {
      void utils.notification.list.invalidate();
    },
  });

  const notifications = data?.items ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = useCallback(
    (id: string) => {
      markReadMutation.mutate({ id });
    },
    [markReadMutation],
  );

  const handleMarkAllRead = useCallback(() => {
    markAllReadMutation.mutate();
  }, [markAllReadMutation]);

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          'relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors',
          'hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2',
        )}
        aria-label={
          unreadCount > 0
            ? `Notifications — ${unreadCount} unread`
            : 'Notifications'
        }
      >
        <BellIcon className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-rose)] px-1 text-[10px] font-bold leading-none text-white"
            aria-hidden="true"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 p-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Notifications
          </h2>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              onClick={handleMarkAllRead}
              disabled={markAllReadMutation.isPending}
              aria-label="Mark all notifications as read"
            >
              <CheckCheckIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </Button>
          )}
        </div>

        <Separator />

        {/* Notification list */}
        <ScrollArea className="max-h-80">
          {isLoading ? (
            <div className="space-y-1 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <NotificationSkeleton key={i} />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <BellIcon
                className="mb-2 h-8 w-8 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <p className="text-sm text-[var(--text-muted)]">
                No notifications yet
              </p>
            </div>
          ) : (
            <ul className="space-y-0.5 p-1" role="list">
              {notifications.map((notification) => {
                const config =
                  NOTIFICATION_TYPE_CONFIG[notification.type] ??
                  NOTIFICATION_TYPE_CONFIG['comment']!;
                const Icon = config.icon;
                const message = getNotificationMessage(
                  notification.type,
                  notification.payload as Record<string, unknown> | null,
                );

                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!notification.read) {
                          handleMarkRead(notification.id);
                        }
                      }}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                        'hover:bg-[var(--bg-secondary)]',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-blue)]',
                        'min-h-[44px]',
                        !notification.read && 'bg-[var(--accent-blue)]/5',
                      )}
                      aria-label={`${notification.read ? '' : 'Unread: '}${message}`}
                    >
                      {/* Icon */}
                      <div
                        className={cn(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                          notification.read
                            ? 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
                            : 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'line-clamp-2 text-[var(--text-secondary)]',
                            !notification.read &&
                              'font-medium text-[var(--text-primary)]',
                          )}
                        >
                          {message}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {formatTimeAgo(notification.createdAt)}
                        </p>
                      </div>

                      {/* Unread dot */}
                      {!notification.read && (
                        <span
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-blue)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

function NotificationSkeleton() {
  return (
    <div className="flex items-start gap-3 px-3 py-2.5">
      <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

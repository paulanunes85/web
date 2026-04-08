'use client';

import { useState, useCallback, useMemo } from 'react';
import { api } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  MessageSquareIcon,
  SendIcon,
  CornerDownRightIcon,
} from 'lucide-react';
import { MentionPicker } from '@/components/objectives/mention-picker';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface CommentData {
  id: string;
  objectiveId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

interface CommentNode extends CommentData {
  replies: CommentNode[];
}

interface CommentThreadProps {
  objectiveId: string;
  productionId: string;
}

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function buildCommentTree(comments: CommentData[]): CommentNode[] {
  const map = new Map<string, CommentNode>();
  const roots: CommentNode[] = [];

  for (const comment of comments) {
    map.set(comment.id, { ...comment, replies: [] });
  }

  for (const comment of comments) {
    const node = map.get(comment.id)!;
    if (comment.parentId && map.has(comment.parentId)) {
      map.get(comment.parentId)!.replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

function formatCommentDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getUserInitial(name: string): string {
  return name[0]?.toUpperCase() ?? '?';
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export const CommentThread = ({
  objectiveId,
  productionId,
}: CommentThreadProps) => {
  const utils = api.useUtils();

  const {
    data: comments,
    isLoading,
    error,
  } = api.comment.list.useQuery({ objectiveId });

  const createMutation = api.comment.create.useMutation({
    onSuccess: () => {
      void utils.comment.list.invalidate({ objectiveId });
      void utils.objective.byId.invalidate({ id: objectiveId, productionId });
    },
  });

  const tree = useMemo(
    () => buildCommentTree((comments ?? []) as CommentData[]),
    [comments],
  );

  const handleSubmit = useCallback(
    (content: string, parentId?: string) => {
      if (!content.trim()) return;
      createMutation.mutate({
        objectiveId,
        content: content.trim(),
        parentId,
      });
    },
    [objectiveId, createMutation],
  );

  if (isLoading) return <CommentThreadSkeleton />;

  if (error) {
    return (
      <p className="text-sm text-[var(--accent-rose)]">
        Failed to load comments.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* New comment input */}
      <CommentInput
        onSubmit={(content) => handleSubmit(content)}
        isPending={createMutation.isPending && !createMutation.variables?.parentId}
        placeholder="Write a comment…"
        productionId={productionId}
      />

      {/* Comment list */}
      {tree.length === 0 ? (
        <div className="py-6 text-center">
          <MessageSquareIcon
            className="mx-auto mb-2 h-8 w-8 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[var(--text-muted)]">
            No comments yet. Start the conversation!
          </p>
        </div>
      ) : (
        <ul className="space-y-4" role="list" aria-label="Comments">
          {tree.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={handleSubmit}
              isSubmitting={createMutation.isPending}
              depth={0}
              productionId={productionId}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

/* ─── Comment Input ────────────────────────────────────────────────────────── */

interface CommentInputProps {
  onSubmit: (content: string) => void;
  isPending: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  onCancel?: () => void;
  productionId?: string;
}

function CommentInput({
  onSubmit,
  isPending,
  placeholder = 'Write a comment…',
  autoFocus = false,
  onCancel,
  productionId,
}: CommentInputProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPending) return;
    onSubmit(content);
    setContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (content.trim() && !isPending) {
        onSubmit(content);
        setContent('');
      }
    }
    if (e.key === 'Escape' && onCancel) {
      onCancel();
    }
  };

  const handleMentionSelect = (displayName: string) => {
    setContent((prev) => `${prev}@${displayName} `);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        maxLength={5000}
        rows={1}
        className="min-h-[44px] flex-1 resize-none"
        aria-label={placeholder}
        autoFocus={autoFocus}
      />
      {productionId && (
        <MentionPicker
          productionId={productionId}
          onSelect={handleMentionSelect}
        />
      )}
      <div className="flex flex-col gap-1">
        <Button
          type="submit"
          size="icon"
          disabled={!content.trim() || isPending}
          aria-label="Send comment"
          className="min-h-[44px] min-w-[44px]"
        >
          <SendIcon className="h-4 w-4" aria-hidden="true" />
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onCancel}
            aria-label="Cancel reply"
            className="min-h-[32px]"
          >
            ✕
          </Button>
        )}
      </div>
    </form>
  );
}

/* ─── Single Comment ───────────────────────────────────────────────────────── */

interface CommentItemProps {
  comment: CommentNode;
  onReply: (content: string, parentId: string) => void;
  isSubmitting: boolean;
  depth: number;
  productionId: string;
}

function CommentItem({ comment, onReply, isSubmitting, depth, productionId }: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const maxDepth = 3;

  const handleReplySubmit = (content: string) => {
    onReply(content, comment.id);
    setShowReplyInput(false);
  };

  return (
    <li className="group">
      <div className="flex gap-3">
        {/* Avatar */}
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
            getUserInitial(comment.user.displayName)
          )}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {comment.user.displayName}
            </span>
            <time
              className="text-xs text-[var(--text-muted)]"
              dateTime={new Date(comment.createdAt).toISOString()}
            >
              {formatCommentDate(comment.createdAt)}
            </time>
          </div>

          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
            {comment.content}
          </p>

          {/* Reply button */}
          {depth < maxDepth && (
            <button
              type="button"
              onClick={() => setShowReplyInput((prev) => !prev)}
              className={cn(
                'mt-1.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[var(--text-muted)] transition-colors',
                'hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-secondary)]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-1',
                'min-h-[28px]',
              )}
              aria-label={`Reply to ${comment.user.displayName}'s comment`}
            >
              <CornerDownRightIcon className="h-3 w-3" aria-hidden="true" />
              Reply
            </button>
          )}

          {/* Reply input */}
          {showReplyInput && (
            <div className="mt-2">
              <CommentInput
                onSubmit={handleReplySubmit}
                isPending={isSubmitting}
                placeholder={`Reply to ${comment.user.displayName}…`}
                autoFocus
                onCancel={() => setShowReplyInput(false)}
                productionId={productionId}
              />
            </div>
          )}

          {/* Nested replies */}
          {comment.replies.length > 0 && (
            <ul
              className="mt-3 space-y-3 border-l-2 border-[var(--border)] pl-4"
              role="list"
              aria-label={`Replies to ${comment.user.displayName}`}
            >
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  isSubmitting={isSubmitting}
                  depth={depth + 1}
                  productionId={productionId}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

/* ─── Skeleton ─────────────────────────────────────────────────────────────── */

export const CommentThreadSkeleton = () => {
  return (
    <div className="space-y-4">
      {/* Input skeleton */}
      <div className="flex gap-2">
        <Skeleton className="h-11 flex-1 rounded-lg" />
        <Skeleton className="h-11 w-11 rounded-lg" />
      </div>

      {/* Comment skeletons */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
};

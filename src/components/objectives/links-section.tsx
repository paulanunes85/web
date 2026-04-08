'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLinkIcon, InfoIcon, LinkIcon, PlusIcon } from 'lucide-react';
import { api } from '@/lib/trpc/client';
import { toast } from 'sonner';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface ObjectiveLink {
  id: string;
  url: string;
  label: string | null;
  description: string | null;
}

interface LinksSectionProps {
  objectiveId: string;
  productionId: string;
  links: ObjectiveLink[];
  status: string;
}

/* ─── Loading Skeleton ─────────────────────────────────────────────────────── */

export function LinksSectionSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-5 w-14" />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-lg border border-[var(--border)] p-3"
          >
            <Skeleton className="mt-0.5 h-4 w-4 shrink-0 rounded" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function LinksSection({ objectiveId, productionId, links, status }: LinksSectionProps) {
  const [showForm, setShowForm] = useState(false);

  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');

  const utils = api.useUtils();

  const addLinkMutation = api.objective.addLink.useMutation({
    onSuccess: () => {
      toast.success('Link added successfully');
      utils.objective.byId.invalidate({ id: objectiveId, productionId });
      setShowForm(false);
      setUrl('');
      setLabel('');
      setDescription('');
    },
    onError: (error) => {
      toast.error(error.message ?? 'Failed to add link');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addLinkMutation.mutate({
      objectiveId,
      productionId,
      url,
      label: label || undefined,
      description: description || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <LinkIcon
              className="h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            Links
            {links.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--bg-tertiary)] px-1.5 text-xs font-medium text-[var(--text-secondary)]">
                {links.length}
              </span>
            )}
          </span>

          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Add link"
            onClick={() => setShowForm(!showForm)}
          >
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
          </Button>
        </CardTitle>
      </CardHeader>

      <CardContent>
        {/* Status info banner */}
        {status !== 'done' && (
          <div className="mb-3 flex items-start gap-2 rounded-lg bg-[var(--accent-blue)]/10 px-3 py-2 text-xs text-[var(--accent-blue)]">
            <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <p>Full link details are available after the objective is marked as done.</p>
          </div>
        )}

        {/* Link list */}
        {links.length > 0 ? (
          <ul className="space-y-2" role="list">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-lg border border-[var(--border)] p-3 text-sm transition-colors hover:bg-[var(--bg-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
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
                    {link.label && (
                      <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                        {link.url}
                      </p>
                    )}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm italic text-[var(--text-muted)]">
            No links added yet.
          </p>
        )}

        {/* Add link form */}
        {showForm && (
          <>
            <Separator className="my-4" />
            <form
              className="space-y-3"
              onSubmit={handleSubmit}
            >
              <div className="space-y-1.5">
                <Label htmlFor={`link-url-${objectiveId}`}>URL</Label>
                <Input
                  id={`link-url-${objectiveId}`}
                  type="url"
                  placeholder="https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={addLinkMutation.isPending}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`link-label-${objectiveId}`}>Label</Label>
                <Input
                  id={`link-label-${objectiveId}`}
                  type="text"
                  placeholder="e.g. Mood board"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  disabled={addLinkMutation.isPending}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`link-desc-${objectiveId}`}>
                  Description
                </Label>
                <Textarea
                  id={`link-desc-${objectiveId}`}
                  placeholder="Optional notes about this link"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={addLinkMutation.isPending}
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-[44px]"
                  disabled={addLinkMutation.isPending}
                  onClick={() => {
                    setShowForm(false);
                    setUrl('');
                    setLabel('');
                    setDescription('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="min-h-[44px]"
                  disabled={addLinkMutation.isPending}
                >
                  <PlusIcon
                    className="h-4 w-4"
                    aria-hidden="true"
                    data-icon="inline-start"
                  />
                  {addLinkMutation.isPending ? 'Adding…' : 'Add Link'}
                </Button>
              </div>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}

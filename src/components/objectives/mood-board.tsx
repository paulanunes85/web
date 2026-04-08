'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ImageIcon } from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface MoodBoardLink {
  id: string;
  url: string;
  label: string | null;
}

interface MoodBoardProps {
  links: MoodBoardLink[];
  productionId: string;
}

interface OgData {
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
  url: string;
}

/* ─── OG Data Hook ─────────────────────────────────────────────────────────── */

function useOgData(url: string) {
  const [data, setData] = useState<OgData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchOg() {
      try {
        const res = await fetch(`/api/og?url=${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error('Failed to fetch OG data');
        const json: OgData = await res.json();
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setData(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchOg();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, isLoading };
}

/* ─── Mood Board Tile ──────────────────────────────────────────────────────── */

interface MoodBoardTileProps {
  link: MoodBoardLink;
}

function MoodBoardTile({ link }: MoodBoardTileProps) {
  const { data, isLoading } = useOgData(link.url);

  if (isLoading) {
    return (
      <div className="mb-4 break-inside-avoid">
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  if (!data?.image) {
    return null;
  }

  const displayLabel = link.label || data.title || data.siteName || link.url;

  return (
    <div className="mb-4 break-inside-avoid">
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block overflow-hidden rounded-lg ring-1 ring-[var(--border)] transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
        aria-label={`Open ${displayLabel} in new tab`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.image}
          alt={displayLabel}
          loading="lazy"
          className="block w-full object-cover transition-transform duration-200 group-hover:scale-105"
          onError={(e) => {
            // Hide broken images
            (e.currentTarget.closest('div.mb-4') as HTMLElement | null)?.classList.add('hidden');
          }}
        />

        {/* Hover overlay with label */}
        <div
          className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
          aria-hidden="true"
        >
          <span className="line-clamp-2 text-sm font-medium text-white">
            {displayLabel}
          </span>
        </div>
      </a>
    </div>
  );
}

/* ─── Loading Skeleton ─────────────────────────────────────────────────────── */

export function MoodBoardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-5 w-24" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className="gap-4"
          style={{ columns: 2 }}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="mb-4 break-inside-avoid">
              <Skeleton
                className="w-full rounded-lg"
                style={{ height: `${120 + (i % 3) * 40}px` }}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function MoodBoard({ links, productionId: _productionId }: MoodBoardProps) {
  if (links.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon
              className="h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            Mood Board
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No images yet"
            description="Add links with OG images to populate the mood board."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon
            className="h-4 w-4 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          Mood Board
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--bg-tertiary)] px-1.5 text-xs font-medium text-[var(--text-secondary)]">
            {links.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          role="list"
          aria-label="Mood board images"
          className="gap-4 [column-count:2] sm:[column-count:3] lg:[column-count:4]"
        >
          {links.map((link) => (
            <div key={link.id} role="listitem">
              <MoodBoardTile link={link} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

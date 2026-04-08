'use client';

import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangleIcon, RefreshCwIcon } from 'lucide-react';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/* ─── Error Boundary Page ──────────────────────────────────────────────────── */

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('[ErrorBoundary]', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-secondary)] p-6">
      <Card className="w-full max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-4 py-12">
          {/* Error icon */}
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-rose)]/10">
            <AlertTriangleIcon
              className="h-7 w-7 text-[var(--accent-rose)]"
              aria-hidden="true"
            />
          </div>

          {/* Heading */}
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            Something went wrong
          </h1>

          {/* Error message */}
          <p className="max-w-xs text-sm text-[var(--text-secondary)]">
            {error.message || 'An unexpected error occurred. Please try again.'}
          </p>

          {/* Error digest for debugging */}
          {error.digest && (
            <p className="text-xs text-[var(--text-muted)]">
              Error ID: {error.digest}
            </p>
          )}

          {/* Retry action */}
          <Button
            variant="default"
            size="lg"
            className="mt-2 min-h-[44px]"
            onClick={reset}
          >
            <RefreshCwIcon
              className="h-4 w-4"
              aria-hidden="true"
              data-icon="inline-start"
            />
            Try again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

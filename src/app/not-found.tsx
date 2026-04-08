import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-secondary)] p-6">
      <Card className="w-full max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-4 py-12">
          {/* Large 404 number */}
          <span
            className="text-7xl font-bold tracking-tight text-[var(--accent-blue)]"
            aria-hidden="true"
          >
            404
          </span>

          {/* Heading */}
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            Page not found
          </h1>

          {/* Description */}
          <p className="max-w-xs text-sm text-[var(--text-secondary)]">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>

          {/* Action */}
          <Link href="/dashboard" className="mt-2">
            <Button
              variant="default"
              size="lg"
              className="min-h-[44px]"
            >
              <ArrowLeftIcon
                className="h-4 w-4"
                aria-hidden="true"
                data-icon="inline-start"
              />
              Go back to dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

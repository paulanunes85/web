'use client';

import { use } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ArrowLeft, FileText } from 'lucide-react';

interface MyDocumentsPageProps {
  params: Promise<{ productionId: string }>;
}

export default function MyDocumentsPage({ params }: MyDocumentsPageProps) {
  const { productionId } = use(params);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link
        href={`/productions/${productionId}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to production
      </Link>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--accent-lavender)]/10">
          <FileText className="size-5 text-[var(--accent-lavender)]" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">My Documents</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your personal document links for this production
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="Coming soon"
            description="Personal document management is under development. You'll be able to save and organize your own document links here."
          />
        </CardContent>
      </Card>
    </div>
  );
}

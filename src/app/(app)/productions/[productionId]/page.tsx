import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerCaller } from '@/lib/trpc/server';
import { StatusPill } from '@/components/ui/status-pill';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DepartmentList } from '@/components/departments/department-list';
import { ProductionHeader } from '@/components/productions/production-header';

interface ProductionPageProps {
  params: Promise<{ productionId: string }>;
}

export async function generateMetadata({ params }: ProductionPageProps): Promise<Metadata> {
  const { productionId } = await params;
  const caller = await createServerCaller();

  try {
    const production = await caller.production.byId({ productionId });
    return { title: production.title };
  } catch {
    return { title: 'Production' };
  }
}

export default async function ProductionDetailPage({ params }: ProductionPageProps) {
  const { productionId } = await params;
  const caller = await createServerCaller();

  let production;
  try {
    production = await caller.production.byId({ productionId });
  } catch {
    notFound();
  }

  const prodRecord = production as unknown as Record<string, unknown>;
  const directorVision = prodRecord.directorVision as Record<string, unknown> | undefined;
  const visionText = typeof directorVision?.text === 'string' ? directorVision.text : null;

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              {production.title}
            </h1>
            <StatusPill status={production.type} />
          </div>
          <ProductionHeader productionId={productionId} />
        </div>
        {production.logline && (
          <p className="text-sm text-[var(--text-secondary)]">{production.logline}</p>
        )}
      </div>

      {visionText && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Director&apos;s Vision</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
              {visionText}
            </p>
          </CardContent>
        </Card>
      )}

      <DepartmentList productionId={productionId} />
    </div>
  );
}

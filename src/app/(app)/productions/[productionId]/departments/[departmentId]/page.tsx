import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerCaller } from '@/lib/trpc/server';
import { ObjectiveList } from '@/components/objectives/objective-list';
import { ObjectiveCreateDialog } from '@/components/objectives/objective-create-dialog';

interface DepartmentPageProps {
  params: Promise<{ productionId: string; departmentId: string }>;
}

export async function generateMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { productionId, departmentId } = await params;
  const caller = await createServerCaller();

  try {
    const departments = await caller.department.list({ productionId });
    const department = departments.find((d) => d.id === departmentId);
    return { title: department?.name ?? 'Department' };
  } catch {
    return { title: 'Department' };
  }
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { productionId, departmentId } = await params;
  const caller = await createServerCaller();

  const departments = await caller.department.list({ productionId });
  const department = departments.find((d) => d.id === departmentId);
  if (!department) notFound();

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">{department.name}</h1>
        <ObjectiveCreateDialog productionId={productionId} departmentId={departmentId} />
      </div>

      <ObjectiveList productionId={productionId} departmentId={departmentId} />
    </div>
  );
}

import type { Metadata } from 'next';
import { ObjectiveDetailPage } from '@/components/objectives/objective-detail-page';

interface ObjectivePageProps {
  params: Promise<{ productionId: string; objectiveId: string }>;
}

export async function generateMetadata({ params }: ObjectivePageProps): Promise<Metadata> {
  const { objectiveId } = await params;
  return { title: `Objective ${objectiveId.slice(0, 8)}` };
}

export default async function ObjectivePage({ params }: ObjectivePageProps) {
  const { productionId, objectiveId } = await params;

  return <ObjectiveDetailPage productionId={productionId} objectiveId={objectiveId} />;
}

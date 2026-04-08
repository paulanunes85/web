'use client';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { MergedObjectives } from './merged-objectives';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface DashboardTabsProps {
  productionId: string;
  children: React.ReactNode;
}

/* ─── Component ────────────────────────────────────────────────────────────── */

export function DashboardTabs({ productionId, children }: DashboardTabsProps) {
  return (
    <Tabs defaultValue="departments">
      <TabsList variant="line">
        <TabsTrigger value="departments">Departments</TabsTrigger>
        <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
      </TabsList>

      <TabsContent value="departments">
        <div className="pt-4">{children}</div>
      </TabsContent>

      <TabsContent value="my-tasks">
        <div className="pt-4">
          <MergedObjectives productionId={productionId} />
        </div>
      </TabsContent>
    </Tabs>
  );
}

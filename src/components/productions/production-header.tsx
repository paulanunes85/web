'use client';

import { api } from '@/lib/trpc/client';
import { InviteMemberDialog } from '@/components/productions/invite-member-dialog';
import { AvatarStack } from '@/components/ui/avatar-stack';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ProductionHeaderProps {
  productionId: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ProductionHeader = ({ productionId }: ProductionHeaderProps) => {
  const { data: production, isLoading } = api.production.byId.useQuery({ productionId });

  if (isLoading) {
    return <ProductionHeaderSkeleton />;
  }

  const members = production?.productionMembers ?? [];

  return (
    <div className="flex items-center gap-3">
      {members.length > 0 ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={<div className="cursor-default" />}
            >
                <AvatarStack
                  users={members.map((m) => ({
                    id: m.userId,
                    name: m.user?.displayName ?? m.user?.email ?? 'Member',
                    image: m.user?.avatarUrl,
                  }))}
                  max={4}
                  size="sm"
                />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {members.length} {members.length === 1 ? 'member' : 'members'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <span className="text-sm text-[var(--text-secondary)]">No members yet</span>
      )}

      <InviteMemberDialog productionId={productionId} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */

function ProductionHeaderSkeleton() {
  return (
    <div className="flex items-center gap-3" aria-busy="true" aria-label="Loading members">
      <div className="flex -space-x-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="size-7 rounded-full border-2 border-[var(--bg-primary)]" />
        ))}
      </div>
      <Skeleton className="h-8 w-32 rounded-md" />
    </div>
  );
}

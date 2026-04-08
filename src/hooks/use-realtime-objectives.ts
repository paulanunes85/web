'use client';

import { useEffect } from 'react';
import { useSocket } from './use-socket';
import { api } from '@/lib/trpc/client';

/**
 * Listens for real-time Socket.IO events related to objectives,
 * comments, and progress, then invalidates the relevant TanStack Query
 * caches so the UI stays up-to-date across all connected clients.
 */
export function useRealtimeObjectives(productionId: string) {
  const socket = useSocket({ productionId });
  const utils = api.useUtils();

  useEffect(() => {
    const handleStatusChanged = () => {
      void utils.objective.list.invalidate();
      void utils.objective.byId.invalidate();
    };

    const handleAssigneeChanged = () => {
      void utils.objective.list.invalidate();
      void utils.objective.byId.invalidate();
    };

    const handleCommentNew = () => {
      void utils.objective.byId.invalidate();
      void utils.comment.list.invalidate();
    };

    const handleProgressUpdated = () => {
      void utils.objective.list.invalidate();
    };

    socket.on('objective:statusChanged', handleStatusChanged);
    socket.on('objective:assigneeChanged', handleAssigneeChanged);
    socket.on('comment:new', handleCommentNew);
    socket.on('progress:updated', handleProgressUpdated);

    return () => {
      socket.off('objective:statusChanged', handleStatusChanged);
      socket.off('objective:assigneeChanged', handleAssigneeChanged);
      socket.off('comment:new', handleCommentNew);
      socket.off('progress:updated', handleProgressUpdated);
    };
  }, [socket, utils]);
}

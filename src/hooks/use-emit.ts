'use client';

import { useCallback } from 'react';
import { useSocket } from './use-socket';

/**
 * Returns typed helper functions that emit Socket.IO events
 * for a given production room. Call these after a tRPC mutation
 * succeeds so that other connected clients receive the update.
 */
export function useEmit(productionId: string) {
  const socket = useSocket({ productionId });

  const emitObjectiveStatusChanged = useCallback(
    (objectiveId: string, status: string, userId: string) => {
      socket.emit('objective:statusChanged', { productionId, objectiveId, status, userId });
    },
    [socket, productionId],
  );

  const emitAssigneeChanged = useCallback(
    (objectiveId: string, userId: string, action: 'assigned' | 'unassigned') => {
      socket.emit('objective:assigneeChanged', { productionId, objectiveId, userId, action });
    },
    [socket, productionId],
  );

  const emitCommentNew = useCallback(
    (objectiveId: string, comment: { id: string; content: string; userId: string }) => {
      socket.emit('comment:new', { productionId, objectiveId, comment });
    },
    [socket, productionId],
  );

  const emitProgressUpdated = useCallback(
    (departmentId: string, done: number, total: number) => {
      socket.emit('progress:updated', { productionId, departmentId, done, total });
    },
    [socket, productionId],
  );

  return {
    emitObjectiveStatusChanged,
    emitAssigneeChanged,
    emitCommentNew,
    emitProgressUpdated,
  };
}

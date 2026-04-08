'use client';

import { useEffect } from 'react';
import { usePresenceStore } from '@/stores/presence-store';
import { useSocket } from './use-socket';

interface PresenceUser {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  activeProductionId: string | null;
}

export function usePresence(productionId: string) {
  const socket = useSocket({ productionId });
  const { activeUsers, setPresence, removePresence } = usePresenceStore();

  useEffect(() => {
    function onUserJoined(user: PresenceUser) {
      setPresence(user.userId, user);
    }

    function onUserLeft(userId: string) {
      removePresence(userId);
    }

    function onPresenceSnapshot(users: PresenceUser[]) {
      for (const user of users) {
        setPresence(user.userId, user);
      }
    }

    socket.on('presence:joined', onUserJoined);
    socket.on('presence:left', onUserLeft);
    socket.on('presence:snapshot', onPresenceSnapshot);

    return () => {
      socket.off('presence:joined', onUserJoined);
      socket.off('presence:left', onUserLeft);
      socket.off('presence:snapshot', onPresenceSnapshot);
    };
  }, [socket, setPresence, removePresence]);

  const users = Array.from(activeUsers.values()).filter(
    (u) => u.activeProductionId === productionId,
  );

  return { users };
}

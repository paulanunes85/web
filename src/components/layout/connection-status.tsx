'use client';

import { useEffect, useState } from 'react';
import { useSocket } from '@/hooks/use-socket';
import { cn } from '@/lib/utils';

type ConnectionState = 'connected' | 'reconnecting' | 'disconnected';

const STATUS_CONFIG: Record<ConnectionState, { label: string; dotClass: string }> = {
  connected: {
    label: 'Connected',
    dotClass: 'bg-emerald-500',
  },
  reconnecting: {
    label: 'Reconnecting…',
    dotClass: 'bg-amber-500 animate-pulse',
  },
  disconnected: {
    label: 'Offline',
    dotClass: 'bg-red-500',
  },
};

export function ConnectionStatus() {
  const socket = useSocket({ autoConnect: false });
  const [state, setState] = useState<ConnectionState>(() =>
    socket.connected ? 'connected' : 'disconnected',
  );

  useEffect(() => {
    const onConnect = () => setState('connected');
    const onDisconnect = () => setState('disconnected');
    const onReconnectAttempt = () => setState('reconnecting');

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('reconnect_attempt', onReconnectAttempt);

    // Sync initial state in case socket connected before effect ran
    if (socket.connected) {
      setState('connected');
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('reconnect_attempt', onReconnectAttempt);
    };
  }, [socket]);

  const { label, dotClass } = STATUS_CONFIG[state];

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-[var(--text-tertiary)]">
      <span className={cn('inline-block h-2 w-2 rounded-full', dotClass)} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

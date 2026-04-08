'use client';

import { useEffect, useRef } from 'react';
import type { Socket } from 'socket.io-client';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';

interface UseSocketOptions {
  productionId?: string;
  autoConnect?: boolean;
}

export function useSocket({ productionId, autoConnect = true }: UseSocketOptions = {}): Socket {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!autoConnect) return;

    const socket = connectSocket();
    socketRef.current = socket;

    if (productionId) {
      socket.emit('join:production', productionId);
    }

    return () => {
      if (productionId) {
        socket.emit('leave:production', productionId);
      }
    };
  }, [productionId, autoConnect]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!socketRef.current) {
    socketRef.current = getSocket();
  }

  return socketRef.current;
}

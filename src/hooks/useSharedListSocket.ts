import { useCallback, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { WS_BASE } from '../config';
import { share } from '../api/client';

export type SharedList = Awaited<ReturnType<typeof share.getByShareId>>;

export function useSharedList(shareId: string | null) {
  const [list, setList] = useState<SharedList | null>(null);
  const [loading, setLoading] = useState(!!shareId);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const load = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await share.getByShareId(id);
      setList(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      setList(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!shareId) {
      setList(null);
      setLoading(false);
      setError(null);
      return;
    }
    load(shareId);
  }, [shareId, load]);

  useEffect(() => {
    if (!shareId || !list) return;
    const socket = io(WS_BASE, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    const subscribe = () => socket.emit('subscribe', shareId);
    subscribe();
    socket.on('connect', subscribe);

    socket.on('list:updated', (payload: { list: { id: string; title: string; occasion: string | null; shareId: string }; items: SharedList['items'] }) => {
      setList((prev) => (prev ? { ...prev, items: payload.items } : prev));
    });

    return () => {
      socket.off('connect', subscribe);
      socket.emit('unsubscribe', shareId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [shareId, list?.id]);

  return { list, setList, loading, error, reload: () => shareId && load(shareId) };
}

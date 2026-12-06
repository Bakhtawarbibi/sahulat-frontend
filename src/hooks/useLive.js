import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// Real-time refresh: Socket.IO when VITE_SOCKET_URL is set (long-running backend),
// otherwise light polling, which works on Vercel serverless where websockets are not available.
export default function useLive(onChange, { enabled = true, interval = 15000 } = {}) {
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!enabled) return undefined;
    const url = import.meta.env.VITE_SOCKET_URL;
    const token = localStorage.getItem('sahulat_token');
    let socket;
    if (url && token) {
      socket = io(url, { auth: { token } });
      ['booking:new', 'booking:update', 'provider:decision'].forEach((ev) => socket.on(ev, () => cb.current()));
    }
    const timer = setInterval(() => { if (!document.hidden) cb.current(); }, socket ? 60000 : interval);
    return () => { socket?.disconnect(); clearInterval(timer); };
  }, [enabled, interval]);
}

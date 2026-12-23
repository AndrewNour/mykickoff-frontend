import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: Boolean(SOCKET_URL) && import.meta.env.VITE_DISABLE_SOCKET !== 'true',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2500,
    });
  }
  return socketInstance;
}

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const baseUrl =
      (import.meta.env.VITE_SOCKET_URL as string | undefined) ||
      window.location.origin;

    socket = io(baseUrl, {
      withCredentials: true,
      autoConnect: false,
    });
  }
  return socket;
}
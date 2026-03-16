import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5001";

let _socket = null;

export function initSocket(token) {
  if (_socket?.connected) return _socket;
  if (_socket) { _socket.removeAllListeners(); _socket.disconnect(); _socket = null; }
  _socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 30000,
    timeout: 20000,
  });
  return _socket;
}

export function getSocket()       { return _socket; }
export function isSocketConnected() { return _socket?.connected === true; }
export function destroySocket() {
  if (_socket) { _socket.removeAllListeners(); _socket.disconnect(); _socket = null; }
}

import { initSocket, getSocket, destroySocket, isSocketConnected } from "./socket";
import { SOCKET_EVENTS } from "./events";

export { SOCKET_EVENTS };

const _emitQueue  = [];
const MAX_QUEUE   = 50;
const _connSubs   = new Set();

function notifyConn(v) { _connSubs.forEach((fn) => fn(v)); }

function attachSystemListeners(socket) {
  socket.on(SOCKET_EVENTS.SYS_CONNECT,      () => { notifyConn(true);  flushQueue(); });
  socket.on(SOCKET_EVENTS.SYS_DISCONNECT,   () => notifyConn(false));
  socket.on(SOCKET_EVENTS.SYS_CONNECT_ERROR,() => notifyConn(false));
  socket.on(SOCKET_EVENTS.SYS_RECONNECTED,  () => { notifyConn(true);  flushQueue(); });
  socket.on(SOCKET_EVENTS.SYS_RECONNECT_FAILED, () => notifyConn(false));
}

function flushQueue() {
  while (_emitQueue.length > 0) {
    const { event, payload } = _emitQueue.shift();
    socketService.emit(event, payload);
  }
}

const socketService = {
  connect(token) {
    const socket = initSocket(token);
    attachSystemListeners(socket);
  },
  disconnect() {
    destroySocket();
    _emitQueue.length = 0;
    notifyConn(false);
  },
  get isConnected() { return isSocketConnected(); },

  on(event, callback) {
    const socket = getSocket();
    if (!socket) return () => {};
    socket.on(event, callback);
    return () => socket.off(event, callback);
  },
  off(event, callback)  { getSocket()?.off(event, callback); },
  offAll(event)         { getSocket()?.removeAllListeners(event); },

  onConnectionChange(cb) {
    _connSubs.add(cb);
    cb(isSocketConnected());
    return () => _connSubs.delete(cb);
  },

  emit(event, payload, queue = true) {
    const socket = getSocket();
    if (socket?.connected) { socket.emit(event, payload); return; }
    if (queue) {
      if (_emitQueue.length >= MAX_QUEUE) _emitQueue.shift();
      _emitQueue.push({ event, payload });
    }
  },

  sendMessage(payload)        { this.emit(SOCKET_EVENTS.EMIT_SEND_MESSAGE, payload); },
  markMessageSeen(payload)    { this.emit(SOCKET_EVENTS.EMIT_MESSAGE_SEEN, payload, false); },
  markMessageDelivered(p)     { this.emit(SOCKET_EVENTS.EMIT_MESSAGE_DELIVERED, p, false); },
  joinConversation(id)        { this.emit(SOCKET_EVENTS.EMIT_JOIN_CONVERSATION, { conversationId: id }); },
  leaveConversation(id)       { this.emit(SOCKET_EVENTS.EMIT_LEAVE_CONVERSATION, { conversationId: id }); },
  sendTyping(conversationId, isTyping) {
    const event = isTyping ? SOCKET_EVENTS.EMIT_TYPING_START : SOCKET_EVENTS.EMIT_TYPING_STOP;
    this.emit(event, { conversationId }, false);
  },
};

export default socketService;

import { useEffect, useCallback, useState, useRef } from "react";
import socketService from "./socketService";
import { SOCKET_EVENTS } from "./events";
import { debounce } from "../utils/helpers";

export { SOCKET_EVENTS };

export function useSocket(event, handler) {
  useEffect(() => {
    if (!event || !handler) return;
    return socketService.on(event, handler);
  }, [event, handler]);
}

export function useSocketEmit() {
  return useCallback((event, payload, queue = true) => socketService.emit(event, payload, queue), []);
}

export function useConnectionStatus() {
  const [connected, setConnected] = useState(socketService.isConnected);
  useEffect(() => socketService.onConnectionChange(setConnected), []);
  return { isConnected: connected, isDisconnected: !connected };
}

export function useTypingIndicator(conversationId) {
  const isTypingRef = useRef(false);

  const stopDebounced = useCallback(() => {
    const fn = debounce(() => {
      if (isTypingRef.current) {
        socketService.sendTyping(conversationId, false);
        isTypingRef.current = false;
      }
    }, 2000);
    fn();
  }, [conversationId]);


  const notifyTyping = useCallback(() => {
    if (!isTypingRef.current) {
      socketService.sendTyping(conversationId, true);
      isTypingRef.current = true;
    }
    stopDebounced();
  }, [conversationId, stopDebounced]);

  useEffect(() => {
    return () => {
      if (isTypingRef.current) {
        socketService.sendTyping(conversationId, false);
        isTypingRef.current = false;
      }
    };
  }, [conversationId]);

  return { notifyTyping };
}

export function usePresence(watchUserId, initialData = {}) {
  const [isOnline, setIsOnline] = useState(initialData.isOnline ?? false);
  const [lastSeen, setLastSeen] = useState(initialData.lastSeen ?? null);

  useEffect(() => {
    if (!watchUserId) return;
    const u1 = socketService.on(SOCKET_EVENTS.ON_USER_ONLINE,  ({ userId }) => {
      if (userId === watchUserId) setIsOnline(true);
    });
    const u2 = socketService.on(SOCKET_EVENTS.ON_USER_OFFLINE, ({ userId, lastSeen: ls }) => {
      if (userId === watchUserId) { setIsOnline(false); if (ls) setLastSeen(ls); }
    });
    return () => { u1(); u2(); };
  }, [watchUserId]);

  return { isOnline, lastSeen };
}

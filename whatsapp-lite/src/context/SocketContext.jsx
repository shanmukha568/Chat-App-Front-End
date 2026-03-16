import { useEffect, useState } from "react";
import socketService from "../socket/socketService";
import { useAuthStore } from "../utils/authStore";
import { SocketContext } from "./SocketContextBase";

export function SocketProvider({ children }) {
  const { user, token, clearAuth } = useAuthStore();
  const [status, setStatus] = useState("idle");
  const [reconnectAttempt, setReconnectAttempt] = useState(0);

  useEffect(() => {
    let initTimer;
    if (!user || !token) {
      socketService.disconnect();
      initTimer = setTimeout(() => setStatus("idle"), 0);
      return () => clearTimeout(initTimer);
    }
    initTimer = setTimeout(() => setStatus("connecting"), 0);
    socketService.connect(token);

    const unsubConn = socketService.onConnectionChange((connected) =>
      setStatus(connected ? "connected" : "disconnected")
    );
    const onReconnecting = () => { setReconnectAttempt((n) => n + 1); setStatus("reconnecting"); };
    const onReconnected  = () => { setReconnectAttempt(0);           setStatus("connected"); };
    const onFailed       = () => setStatus("disconnected");

    socketService.on("reconnect_attempt", onReconnecting);
    socketService.on("reconnect",         onReconnected);
    socketService.on("reconnect_failed",  onFailed);

    return () => {
      clearTimeout(initTimer);
      unsubConn();
      socketService.off("reconnect_attempt", onReconnecting);
      socketService.off("reconnect",         onReconnected);
      socketService.off("reconnect_failed",  onFailed);
    };
  }, [user, token]);

  useEffect(() => {
    const handler = () => { socketService.disconnect(); clearAuth(); };
    window.addEventListener("auth:expired", handler);
    return () => window.removeEventListener("auth:expired", handler);
  }, [clearAuth]);

  return (
    <SocketContext.Provider value={{
      socketService,
      status,
      isConnected:    status === "connected",
      isReconnecting: status === "reconnecting",
      isDisconnected: status === "disconnected",
      reconnectAttempt,
    }}>
      {children}
    </SocketContext.Provider>
  );
}

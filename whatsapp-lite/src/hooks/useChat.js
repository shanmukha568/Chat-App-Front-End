import { useState, useEffect, useRef, useCallback } from "react";
import chatService   from "../services/chatService";
import socketService from "../socket/socketService";
import { SOCKET_EVENTS } from "../socket/events";
import { useAuthStore }  from "../utils/authStore";

const PAGE_LIMIT = 50;

export function useChat(userId) {
  const { user } = useAuthStore();

  const [conversation,   setConversation]   = useState(null);
  const [participant,    setParticipant]    = useState(null);
  const [messages,       setMessages]       = useState([]);
  const [loadingInit,    setLoadingInit]    = useState(true);
  const [loadingMore,    setLoadingMore]    = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error,          setError]          = useState(null);
  const [isTyping,       setIsTyping]       = useState(false);
  const [page,           setPage]           = useState(1);
  const [hasMore,        setHasMore]        = useState(false);

  const convIdRef      = useRef(null);
  const participantRef = useRef(null);
  const typingTimer    = useRef(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const bootstrap = async () => {
      try {
        setLoadingInit(true); setError(null); setMessages([]); setPage(1); setHasMore(false);

        const conv = await chatService.getOrCreateConversation(userId);
        if (cancelled) return;
        setConversation(conv);
        convIdRef.current = conv.id;

        const part = conv.participant ?? await chatService.getUserById(userId);
        if (cancelled) return;
        setParticipant(part);
        participantRef.current = part;

        socketService.joinConversation(conv.id);

        const { messages: msgs, total } = await chatService.getMessages(conv.id, { page: 1, limit: PAGE_LIMIT });
        if (cancelled) return;

        const sorted = [...(msgs ?? [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        setMessages(sorted);
        setHasMore(sorted.length < total);

        sorted
          .filter((m) => m.senderId !== user?.id && m.status !== "seen")
          .forEach((m) => socketService.markMessageSeen({ messageId: m.id, conversationId: conv.id, senderId: m.senderId }));
        chatService.markAsRead(conv.id).catch(() => {});
      } catch (err) {
        if (!cancelled) setError(err.message ?? "Failed to load conversation.");
      } finally {
        if (!cancelled) setLoadingInit(false);
      }
    };

    bootstrap();
    return () => {
      cancelled = true;
      if (convIdRef.current) { socketService.leaveConversation(convIdRef.current); convIdRef.current = null; }
      clearTimeout(typingTimer.current);
    };
  }, [userId, user?.id]);


  useEffect(() => {
    return socketService.on(SOCKET_EVENTS.ON_RECEIVE_MESSAGE, (msg) => {
      if (msg.conversationId !== convIdRef.current) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;

        const normalized = { ...msg, status: msg.status ?? "delivered" };

        if (msg.senderId === user?.id) {
          const idx = prev.findIndex((m) => {
            if (!m?._isTemp) return false;
            if (m.conversationId !== msg.conversationId) return false;
            if (m.senderId !== msg.senderId) return false;
            if ((m.type ?? "text") !== (msg.type ?? "text")) return false;
            if ((m.content ?? "") !== (msg.content ?? "")) return false;
            if ((m.imageType ?? null) !== (msg.imageType ?? null)) return false;
            if ((m.image ?? null) !== (msg.image ?? null)) return false;
            const dt = Math.abs(new Date(m.createdAt).getTime() - new Date(msg.createdAt ?? Date.now()).getTime());
            return Number.isFinite(dt) && dt < 15000;
          });

          if (idx !== -1) {
            const next = [...prev];
            next[idx] = normalized;
            return next;
          }
        }

        return [...prev, normalized];
      });
      socketService.markMessageDelivered({ messageId: msg.id, conversationId: msg.conversationId, senderId: msg.senderId });
      socketService.markMessageSeen({ messageId: msg.id, conversationId: msg.conversationId, senderId: msg.senderId });
      chatService.markAsRead(convIdRef.current).catch(() => {});
    });
  }, [user?.id]);

  useEffect(() => {
    return socketService.on(SOCKET_EVENTS.ON_UPDATE_MESSAGE_STATUS, ({ messageId, status }) => {
      if (!messageId) return;
      setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, status } : m));
    });
  }, []);

  useEffect(() => {
    const u1 = socketService.on(SOCKET_EVENTS.ON_TYPING_START, ({ conversationId, userId: uid }) => {
      if (conversationId !== convIdRef.current || uid === user?.id) return;
      setIsTyping(true);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setIsTyping(false), 3000);
    });
    const u2 = socketService.on(SOCKET_EVENTS.ON_TYPING_STOP, ({ conversationId, userId: uid }) => {
      if (conversationId !== convIdRef.current || uid === user?.id) return;
      clearTimeout(typingTimer.current);
      setIsTyping(false);
    });
    return () => { u1(); u2(); };
  }, [user?.id]);

  const sendMessage = useCallback(async (payload) => {
    if (!conversation) return;
    const { type = "text", content = "", image = null, imageType = null } = payload;
    if (!content.trim() && !image) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimistic = {
      id: tempId, conversationId: conversation.id, senderId: user?.id,
      type, content, image, imageType, status: "sending", createdAt: new Date().toISOString(), _isTemp: true,
    };

    setMessages((prev) => [...prev, optimistic]);
    setSendingMessage(true);

    try {
      const { message: saved } = await chatService.sendMessage(conversation.id, {
        type,
        content,
        image,
        imageType,
        recipientId: participantRef.current?.id,
      });
      setMessages((prev) => {
        const existingIdx = prev.findIndex((m) => m.id === saved.id);
        if (existingIdx !== -1) {
          const next = [...prev];
          next[existingIdx] = { ...next[existingIdx], ...saved, status: saved.status ?? next[existingIdx].status ?? "sent" };
          return next.filter((m) => m.id !== tempId);
        }

        let replaced = false;
        const next = prev.map((m) => {
          if (m.id !== tempId) return m;
          replaced = true;
          return { ...saved, status: saved.status ?? "sent" };
        });
        if (!replaced) next.push({ ...saved, status: saved.status ?? "sent" });
        return next;
      });
    } catch {
      setMessages((prev) => prev.map((m) => m.id === tempId ? { ...m, status: "failed" } : m));
    } finally {
      setSendingMessage(false);
    }
  }, [conversation, user]);

  const retryMessage = useCallback((failedMsg) => {
    setMessages((prev) => prev.filter((m) => m.id !== failedMsg.id));
    sendMessage({ type: failedMsg.type, content: failedMsg.content, image: failedMsg.image, imageType: failedMsg.imageType });
  }, [sendMessage]);

  const loadMoreMessages = useCallback(async () => {
    if (!conversation || loadingMore || !hasMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const { messages: older, total } = await chatService.getMessages(conversation.id, { page: nextPage, limit: PAGE_LIMIT });
      const sorted = [...(older ?? [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      setMessages((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...sorted.filter((m) => !ids.has(m.id)), ...prev];
      });
      setPage(nextPage);
      setHasMore(messages.length + sorted.length < total);
    } catch (err) {
      console.error("[useChat] loadMore:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [conversation, loadingMore, hasMore, page, messages.length]);

  return {
    conversation, participant, messages, loadingInit, loadingMore,
    sendingMessage, error, isTyping, hasMore,
    sendMessage, loadMoreMessages, retryMessage, setMessages,
  };
}

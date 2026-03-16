import api from "../utils/api";

export const MESSAGE_STATUS = Object.freeze({
  SENDING: "sending", SENT: "sent", DELIVERED: "delivered", SEEN: "seen", FAILED: "failed",
});

export const MESSAGE_TYPE = Object.freeze({ TEXT: "text", IMAGE: "image" });

const DEFAULT_LIMIT = 50;

const messageService = {
  getMessages: async (conversationId, { page = 1, limit = DEFAULT_LIMIT } = {}) => {
    const { data } = await api.get(`/messages/${conversationId}`, { params: { page, limit } });
    const messages = data.messages ?? data.data ?? (Array.isArray(data) ? data : []);
    const total    = data.total ?? data.count ?? messages.length;
    return { messages, total, page, hasMore: data.hasMore ?? messages.length === limit };
  },

  sendMessage: async ({ conversationId, type = "text", content = "", image = null, imageType = null, recipientId }) => {
    if (!conversationId) throw new Error("conversationId is required");
    if (!content?.trim() && !image) throw new Error("Message must have text or image");
    const body = { conversationId, type, content: content?.trim() ?? "" };
    if (image) { body.image = image; body.imageType = imageType; }
    if (recipientId) body.recipientId = recipientId;
    const { data } = await api.post("/messages/send", body);
    return data;
  },

  updateMessageStatus: async (messageId, status) => {
    const { data } = await api.put(`/messages/status`, { messageId, status });
    return data;
  },

  markConversationRead: async (conversationId) => {
    const { data } = await api.patch(`/messages/${conversationId}/read`);
    return data ?? { updated: 0 };
  },

  deleteMessage: async (messageId) => {
    const { data } = await api.delete(`/messages/${messageId}`);
    return data;
  },

  getConversations: async () => {
    const { data } = await api.get("/conversations");
    if (Array.isArray(data))               return data;
    if (Array.isArray(data?.conversations)) return data.conversations;
    return [];
  },

  getOrCreateConversation: async (recipientId) => {
    const { data } = await api.post("/conversations", { recipientId });
    return data?.conversation ?? data;
  },
};

export default messageService;

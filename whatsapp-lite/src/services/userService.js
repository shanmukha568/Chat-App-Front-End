import api from "../utils/api";

function extractUsers(data) {
  if (Array.isArray(data))        return data;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.data))  return data.data;
  return [];
}

const userService = {
  getAllUsers: async ({ page = 1, limit = 100 } = {}) => {
    const { data } = await api.get("/users", { params: { page, limit } });
    return extractUsers(data);
  },

  getUserById: async (userId) => {
    const { data } = await api.get(`/users/${userId}`);
    return data?.user ?? data;
  },

  searchUsers: async (query, { limit = 20 } = {}) => {
    const q = query?.trim();
    if (!q) return [];
    const { data } = await api.get("/users", { params: { q, limit } });
    const arr = extractUsers(data);
    const seen = new Set();
    return arr.filter((u) => { if (seen.has(u.id)) return false; seen.add(u.id); return true; });
  },

  getUserStatus: async (userId) => {
    const { data } = await api.get(`/users/${userId}/status`);
    return { isOnline: data.isOnline ?? false, lastSeen: data.lastSeen ?? null };
  },

  getConversations: async () => {
    const { data } = await api.get("/conversations");
    if (Array.isArray(data))               return data;
    if (Array.isArray(data?.conversations)) return data.conversations;
    return [];
  },

  updateMyAvatar: async ({ avatar }) => {
    const { data } = await api.put("/users/me/avatar", { avatar });
    return data?.user ?? data;
  },
};

export default userService;

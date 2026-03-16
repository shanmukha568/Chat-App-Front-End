import api, { setAuthToken, tokenStorage } from "../utils/api";

function persistAuth({ user, token }) {
  tokenStorage.set(token);
  localStorage.setItem("user", JSON.stringify(user));
  setAuthToken(token);
}

const authService = {
  register: async ({ name, email, phone, password }) => {
    const { data } = await api.post("/register", {
      name: name.trim(), email: email.trim().toLowerCase(),
      phone_number: phone.trim(), password,
    });
    persistAuth(data);
    return data;
  },

  login: async ({ phone, password }) => {
    const { data } = await api.post("/login", { phone_number: phone.trim(), password });
    persistAuth(data);
    return data;
  },

  resetPassword: async ({ phone, newPassword }) => {
    const { data } = await api.post("/reset-password", {
      phone_number: phone.trim(),
      new_password: newPassword,
    });
    return data;
  },

  getMe: async () => {
    const { data } = await api.get("/auth/me");
    const user = data.user ?? data;
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  },

  logout: async () => {
    await api.post("/logout").catch(() => {});
    tokenStorage.clear();
    setAuthToken(null);
  },

  isAuthenticated: () => Boolean(tokenStorage.get()),
};

export default authService;

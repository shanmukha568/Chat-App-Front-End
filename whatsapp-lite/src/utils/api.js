import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export const tokenStorage = {
  get:   ()    => {
    const t = localStorage.getItem("token");
    if (!t || t === "undefined" || t === "null") return null;
    return t;
  },
  set:   (t)   => localStorage.setItem("token", t),
  clear: ()    => { localStorage.removeItem("token"); localStorage.removeItem("user"); },
};

export function setAuthToken(token) {
  if (token) {
    tokenStorage.set(token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    tokenStorage.clear();
    delete api.defaults.headers.common.Authorization;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RETRY_SET = new Set([502, 503, 504]);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config._retryCount = config._retryCount ?? 0;
  return config;
});

api.interceptors.response.use(
  (res) => {
    // Backend wraps successful responses as: { success: true, message, data }
    // Most UI services expect to receive the payload directly.
    const body = res?.data;
    if (body && typeof body === "object" && body.success === true && "data" in body) {
      res.data = body.data;
      res._message = body.message;
    }
    return res;
  },
  async (error) => {
    const status = error.response?.status;
    const config = error.config;

    if (status === 401) {
      tokenStorage.clear();
      window.dispatchEvent(new CustomEvent("auth:expired"));
      return Promise.reject(error);
    }

    const isTransient = !error.response || RETRY_SET.has(status);
    if (isTransient && config && config._retryCount < 3) {
      config._retryCount += 1;
      await sleep(800 * Math.pow(2, config._retryCount - 1));
      return api(config);
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (status ? `Request failed (${status})` : "Network error");

    return Promise.reject({ ...error, message });
  }
);

export default api;

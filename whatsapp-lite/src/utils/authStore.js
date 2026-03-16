import { useState, useEffect } from "react";

const storedUser = localStorage.getItem("user");
const storedToken = localStorage.getItem("token");

let _user = null;
let _token = storedToken && storedToken !== "undefined" && storedToken !== "null" ? storedToken : null;

try {
  _user = storedUser ? JSON.parse(storedUser) : null;
} catch {
  _user = null;
}

const _subs = new Set();

function notify() {
  _subs.forEach((fn) => fn());
}

export const authStore = {
  getState: () => ({ user: _user, token: _token }),

  setAuth: (user, token) => {
    _user = user;
    _token = token && token !== "undefined" && token !== "null" ? token : null;

    localStorage.setItem("user", JSON.stringify(user));
    if (_token) localStorage.setItem("token", _token);
    else localStorage.removeItem("token");

    notify();
  },

  clearAuth: () => {
    _user = null;
    _token = null;

    localStorage.removeItem("user");
    localStorage.removeItem("token");

    notify();
  },

  subscribe: (fn) => {
    _subs.add(fn);
    return () => _subs.delete(fn);
  },
};

export function useAuthStore() {
  const [state, setState] = useState(authStore.getState);

  useEffect(() => authStore.subscribe(() => setState(authStore.getState())), []);

  return {
    ...state,
    setAuth: (u, t) => authStore.setAuth(u, t),
    clearAuth: () => authStore.clearAuth(),
  };
}

// src/stores/useAuthStore.ts
"use client";

import { create } from "zustand";
import Cookies from "js-cookie";
import axios from "axios";
import { login as apiLogin, logout as apiLogout } from "@/services/api";

interface User {
  id: number;
  name: string;
  email: string;
  companyId?: number | string;
  shopId?: number | string;
  traderId?: number | string;
  organizationId?: number | string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: Cookies.get("_token_web") || null,
  loading: false,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),

  setToken: (token) => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }

    set({ token, isAuthenticated: Boolean(token) });
  },

  fetchUser: async () => {
    set({ loading: true });
    const token = Cookies.get("_token_web");

    if (!token) {
      delete axios.defaults.headers.common["Authorization"];
      set({ user: null, token: null, loading: false, isAuthenticated: false });
      return;
    }

    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    try {
      const res = await axios.get("/me");
      set({ user: res.data, token, loading: false, isAuthenticated: true });
    } catch (error) {
      Cookies.remove("_token_web");
      delete axios.defaults.headers.common["Authorization"];
      set({ user: null, token: null, loading: false, isAuthenticated: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true });

    const response = await apiLogin(email, password);
    const token = response.token;

    Cookies.set("_token_web", token, {
      expires: 1,
      secure: true,
      sameSite: "strict",
    });

    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    set({ token, isAuthenticated: true });

    await useAuthStore.getState().fetchUser();
    set({ loading: false });
  },

  logout: () => {
    apiLogout();
    Cookies.remove("_token_web");
    delete axios.defaults.headers.common["Authorization"];
    set({ user: null, token: null, loading: false, isAuthenticated: false });
  },
}));

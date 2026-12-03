import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { apiCall, ApiError } from "@/api/http";

type AdminUser = Record<string, any> & {
  id: number;
  role: string;
};

export const useAuthStore = defineStore("auth-store", {
  state: () => ({
    user: null as AdminUser | null,
    ...createRequestState(),
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
  },
  actions: {
    // the server no longer accepts our session (expired cookie)
    expire() {
      this.user = null;
      this.loaded = true;
    },
    async fetchMe() {
      if (this.user) return;

      this.loaded = false;
      this.loading = true;
      this.error = false;
      try {
        const me = await apiCall<AdminUser>("/auth/me", {
          credentials: "include",
        });
        if (me) this.user = me;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) this.user = null;
        else this.error = true;
      } finally {
        this.loading = false;
        this.loaded = true;
      }
    },
    async login(body: { email: string; password: string }) {
      this.loaded = false;
      this.loading = true;
      this.error = false;
      try {
        const res = await apiCall<AdminUser>("/auth/login", {
          method: "POST",
          body,
          credentials: "include",
        });
        if (res) this.user = res;
        return res;
      } catch (e) {
        this.user = null;
        this.error = true;
        if (e instanceof ApiError && e.status === 401)
          throw new Error("Invalid email or password");
        throw e;
      } finally {
        this.loading = false;
        this.loaded = true;
      }
    },
    async logout() {
      this.loaded = false;
      this.loading = true;
      this.error = false;
      try {
        await apiCall("/auth/logout", { method: "POST", credentials: "include" });
      } catch {
        this.error = true;
      } finally {
        this.user = null;
        this.loading = false;
        this.loaded = true;
      }
    },
  },
});

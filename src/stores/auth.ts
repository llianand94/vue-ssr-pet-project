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
    // a request answered 401 while the admin was on a page they must not leave (see the banner)
    sessionExpired: false,
    ...createRequestState(),
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
    // the demo account can look at everything and change nothing (the API answers 403 to a write)
    readOnly: (state) => state.user?.role === "DEMO",
  },
  actions: {
    // the server no longer accepts our session (expired cookie)
    expire() {
      this.user = null;
      this.sessionExpired = false;
      this.loaded = true;
    },
    // show the "sign in again" banner and keep the page as it is
    markExpired() {
      this.sessionExpired = true;
    },
    // "I signed in": true when the session works again, and the banner goes away
    async recheck(): Promise<boolean> {
      try {
        const me = await apiCall<AdminUser>("/auth/me", { credentials: "include" });
        if (me) {
          this.user = me;
          this.sessionExpired = false;
          return true;
        }
      } catch {
        // still signed out, or the server is not reachable
      }
      return false;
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
        // the API allows a few attempts a minute per address
        if (e instanceof ApiError && e.status === 429)
          throw new Error("Too many attempts. Wait a minute and try again");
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
        this.sessionExpired = false;
        this.loading = false;
        this.loaded = true;
      }
    },
  },
});

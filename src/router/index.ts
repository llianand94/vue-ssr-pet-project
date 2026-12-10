import { createRouter, type RouterHistory } from "vue-router";
import { adminRoutes } from "./admin.routes.ts";
import PublicLayout from "@/layouts/PublicLayout.vue";
import { publicRoutes } from "./public.routes.ts";
import { useAuthStore } from "@/stores/auth.ts";
import { setUnauthorizedHandler } from "@/api/http.ts";

export function createAppRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes: [
      { path: "/", component: PublicLayout, children: publicRoutes },
      ...adminRoutes,
    ],
  });
  router.beforeEach(async (to) => {
    if (!to.meta?.admin) return true;
    const auth = useAuthStore();
    if (!auth.loaded) await auth.fetchMe();
    // the login page is public, but a logged-in user has no reason to see it
    if (to.meta.public) return auth.isAuthenticated ? { name: "admin" } : true;
    if (!auth.isAuthenticated) {
      return { name: "admin-login", query: { redirect: to.fullPath } };
    }
    // pages that only change data are closed to the read-only demo account
    if (to.meta.write && auth.readOnly) return { name: "admin" };
    return true;
  });
  // client only: the server never makes authenticated calls
  if (!import.meta.env.SSR) {
    setUnauthorizedHandler((mode) => {
      const current = router.currentRoute.value;
      if (current.meta.public) return;
      if (mode === "banner") {
        useAuthStore().markExpired();
        return;
      }
      useAuthStore().expire();
      router.push({ name: "admin-login", query: { redirect: current.fullPath, expired: "1" } });
    });
  }
  return router;
}

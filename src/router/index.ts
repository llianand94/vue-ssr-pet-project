import { createRouter, type RouterHistory } from "vue-router";
import { adminRoutes } from "./admin.routes.ts";
import PublicLayout from "@/layouts/PublicLayout.vue";
import { publicRoutes } from "./public.routes.ts";
import { useAuthStore } from "@/stores/auth.ts";

export function createAppRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes: [
      { path: "/", component: PublicLayout, children: publicRoutes },
      ...adminRoutes,
    ],
  });
  router.beforeEach(async (to) => {
    if (!to.meta?.admin || to.meta?.public) return true;
    const auth = useAuthStore();
    if (!auth.loaded) await auth.fetchMe();
    return auth.isAuthenticated ? true : { name: "admin-login", query: { redirect: to.fullPath } };
  });
  return router;
}

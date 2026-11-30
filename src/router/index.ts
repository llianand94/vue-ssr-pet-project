import { createRouter, type RouterHistory } from "vue-router";
import { adminRoutes } from "./admin.routes.ts";
import PublicLayout from "@/layouts/PublicLayout.vue";
import { publicRoutes } from "./public.routes.ts";

export function createAppRouter(history: RouterHistory) {
  const router =  createRouter({
    history,
    routes: [
      { path: "/", component: PublicLayout, children: publicRoutes },
      ...adminRoutes,
    ],
  });
  router.beforeEach((guard) => {
    // TODO here need to add check logic and redirect if false auth
    // if (guard.meta?.admin && !guard.meta?.public) return { name: 'admin-login' };
    return true;
  })
  return router;
}

import { createSSRApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { createAppRouter } from "./router";
import type { RouterHistory } from "vue-router";

export function createApp(history: RouterHistory) {
  const app = createSSRApp(App);
  const router = createAppRouter(history);
  const pinia = createPinia();

  app.use(pinia).use(router);

  return { app, router, pinia };
}

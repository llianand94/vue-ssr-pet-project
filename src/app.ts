import { createSSRApp, createApp as createNotSSRApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { createAppRouter } from "./router";
import type { RouterHistory } from "vue-router";
import type { VueHeadClient } from "@unhead/vue/client";

// head differs between server and browser
export function createApp(history: RouterHistory, head: VueHeadClient<any, any>) {
  const app = history.location.startsWith('/admin') ? createNotSSRApp(App) : createSSRApp(App);
  const router = createAppRouter(history);
  const pinia = createPinia();

  app.use(pinia);
  app.use(router);
  app.use(head);

  return { app, router, pinia };
}

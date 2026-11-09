import { createSSRApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { createAppRouter } from "./router";
import type { RouterHistory } from "vue-router";
import type { VueHeadClient } from "@unhead/vue/client";

// head differs between server and browser, so it is passed in (like history)
export function createApp(history: RouterHistory, head: VueHeadClient<any, any>) {
  const app = createSSRApp(App);
  const router = createAppRouter(history);
  const pinia = createPinia();

  app.use(pinia).use(router).use(head);

  return { app, router, pinia };
}

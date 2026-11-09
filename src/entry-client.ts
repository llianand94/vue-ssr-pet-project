import { createWebHistory } from "vue-router";
import { createHead } from "@unhead/vue/client";
import { createApp } from "./app";

const { app, router, pinia } = createApp(createWebHistory(), createHead());

// restore the state the server serialized into the HTML
if (window.__PINIA__) {
  pinia.state.value = window.__PINIA__;
}

router.isReady().then(() => {
  app.mount("#app"); // hydrates the server-rendered HTML
});

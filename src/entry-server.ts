import { createMemoryHistory } from "vue-router";
import { renderToString } from "vue/server-renderer";
import { createApp } from "./app";

export async function render(url: string) {
  // fresh app, router and pinia for every request
  const { app, router, pinia } = createApp(createMemoryHistory());

  await router.push(url);

  await router.isReady();
  const ctx: { notFound?: boolean } = {};
  const html = await renderToString(app, ctx);
  const isNoRoute = router.currentRoute.value.matched[0]?.name === "all";
  
  // DEV entry-server.ts, after renderToString
  console.log("[render]", url, "notFound:", ctx.notFound, 'isNoRoute', isNoRoute);
  return {
    html,
    state: pinia.state.value,
    notFound: ctx.notFound || isNoRoute,
  };
}

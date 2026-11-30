import { createMemoryHistory } from "vue-router";
import { renderToString } from "vue/server-renderer";
import { createHead } from "@unhead/vue/server";
import { createApp } from "./app";
import { parseVehicleCookie } from "./config/vehicleCookie";
import { getVehicles } from "./api/vehicles";
import { useMyVehicleStore } from "./stores/myVehicle";
import { useCategoriesStore } from "./stores/categories";
import type { SsrContext } from "./types/ssr";

export { buildRobots, buildSitemap } from "./sitemap";

export async function render(url: string, cookie?: string) {
  // fresh app, router, pinia and head for every request
  const head = createHead();
  const { app, router, pinia } = createApp(createMemoryHistory(), head);

  const saved = parseVehicleCookie(cookie);
  if (saved) {
    const patch: { make: string; model: string; label?: string } = { ...saved };
    try {
      const veh = (await getVehicles(saved.make, saved.model))[0];
      if (veh) patch.label = `${veh.make} ${veh.model}`;
    } catch (e) {
      console.error(e);
    } finally {
      useMyVehicleStore(pinia).$patch(patch);
    }
  }
  await useCategoriesStore(pinia).load();
  await router.push(url);

  await router.isReady();
  const ctx: SsrContext = {};
  const html = await renderToString(app, ctx);
  // tags collected from useHead()/useSeoMeta() while rendering
  const { headTags } = head.render();
  const isNoRoute = router.currentRoute.value.matched.some(r => r.name === "all");

  return {
    html,
    headTags,
    state: pinia.state.value,
    notFound: ctx.notFound || isNoRoute,
    unavailable: ctx.unavailable,
  };
}

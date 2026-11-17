import { createMemoryHistory } from "vue-router";
import { renderToString } from "vue/server-renderer";
import { createHead } from "@unhead/vue/server";
import { createApp } from "./app";
import { parseVehicleCookie } from "./config/vehicleCookie";
import { getVehicles } from "./api/vehicles";
import { useMyVehicleStore } from "./stores/myVehicle";
import { useCategoriesStore } from "./stores/categories";

export { buildRobots, buildSitemap } from "./sitemap";

export async function render(url: string, cookie?: string) {
  // fresh app, router, pinia and head for every request
  const head = createHead();
  const { app, router, pinia } = createApp(createMemoryHistory(), head);

  const saved = parseVehicleCookie(cookie);
  if (saved) {
    const veh = (await getVehicles(saved.make, saved.model))[0];
    if (veh)
      useMyVehicleStore(pinia).$patch({
        ...saved,
        label: `${veh.make} ${veh.model}`,
      });
  }
  await useCategoriesStore(pinia).load();
  await router.push(url);

  await router.isReady();
  const ctx: { notFound?: boolean } = {};
  const html = await renderToString(app, ctx);
  // tags collected from useHead()/useSeoMeta() while rendering
  const { headTags } = head.render();
  const isNoRoute = router.currentRoute.value.matched[0]?.name === "all";

  return {
    html,
    headTags,
    state: pinia.state.value,
    notFound: ctx.notFound || isNoRoute,
  };
}

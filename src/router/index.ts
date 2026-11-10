import HomeView from "@/views/HomeView.vue";
import CatalogView from "../views/CatalogView.vue";
import { createRouter, type RouterHistory } from "vue-router";
import PartView from "@/views/PartView.vue";
import NotExistView from "@/views/NotExistView.vue";
import VehicleView from "@/views/VehicleView.vue";
import SearchView from "@/views/SearchView.vue";

export function createAppRouter(history: RouterHistory) {
  return createRouter({
    history,
    routes: [
      { path: "/", name: "home", component: HomeView },
      {
        path: "/vehicle/:make/:model",
        name: "vehicle",
        component: VehicleView,
      },
      { path: "/search", name: "search", component: SearchView },
      { path: "/part/:slug", name: "part", component: PartView },
      { path: "/catalog/:category?", name: "catalog", component: CatalogView },
      { path: "/:pathMatch(.*)*", name: "all", component: NotExistView },
    ],
  });
}

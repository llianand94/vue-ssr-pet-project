import CatalogView from "@/views/CatalogView.vue";
import HomeView from "@/views/HomeView.vue";
import NotExistView from "@/views/NotExistView.vue";
import PartView from "@/views/PartView.vue";
import SearchView from "@/views/SearchView.vue";
import VehicleView from "@/views/VehicleView.vue";
import type { RouteRecordRaw } from "vue-router";

export const publicRoutes: RouteRecordRaw[] = [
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
];

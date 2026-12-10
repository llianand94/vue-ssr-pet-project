import type { RouteRecordRaw } from "vue-router";

export const adminRoutes: RouteRecordRaw[] = [
  {
    path: "/admin/login",
    name: "admin-login",
    component: () => import("@/views/admin/AdminLoginView.vue"),
    meta: { admin: true, public: true },
  },
  {
    path: "/admin",
    component: () => import("@/layouts/AdminLayout.vue"),
    meta: { admin: true },
    children: [
      {
        path: "",
        name: "admin",
        component: () => import("@/views/admin/AdminView.vue"),
      },
      {
        path: "parts",
        name: "admin-parts",
        component: () => import("@/views/admin/AdminPartsView.vue"),
      },
      {
        path: "parts/new",
        name: "admin-part-new",
        component: () => import("@/views/admin/AdminPartNewView.vue"),
        meta: { write: true },
      },
      {
        path: "import",
        name: "admin-import",
        component: () => import("@/views/admin/AdminImportView.vue"),
        meta: { write: true },
      },
      {
        path: "parts/:id(\\d+)",
        name: "admin-part",
        component: () => import("@/views/admin/AdminPartEditView.vue"),
      },
    ],
  },
];
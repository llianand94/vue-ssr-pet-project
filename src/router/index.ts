import HomeView from '@/views/HomeView.vue';
import CatalogView from '../views/CatalogView.vue';
import { createRouter, createWebHistory } from 'vue-router';

export const Router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/catalog', name: 'catalog', component: CatalogView },
  ]
})
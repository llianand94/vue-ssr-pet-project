import HomeView from '@/views/HomeView.vue';
import CatalogView from '../views/CatalogView.vue';
import { createRouter, createWebHistory, type RouterHistory } from 'vue-router';

export function createAppRouter (history: RouterHistory) {
return createRouter({
  history,
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/catalog', name: 'catalog', component: CatalogView },
  ]
})}
import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      { path: 'versus', component: () => import('pages/screens/versusPage.vue') },
      { path: 'quienAdivinaPrimero', component: () => import('pages/screens/quienAdivinaPrimeroPage.vue') },
      { path: 'truco', component: () => import('pages/screens/anotadorTrucoPage.vue') },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;

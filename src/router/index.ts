import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import * as Keys from './router-keys';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/headend/sourceManagement',
  },
  {
    path: '/videoCloud/assetList',
    name: Keys.ASSET_LIST,
    component: () => import('../views/video-cloud/asset-list/index.vue'),
  },
  {
    path: '/videoCloud/vodManagement',
    name: Keys.VOD_MANAGEMENT,
    component: () => import('../views/video-cloud/vod-management/index.vue'),
    meta: {},
  },
  {
    path: '/headend/sourceManagement',
    name: Keys.SOURCE_MANAGEMENT,
    component: () => import('../views/headend/source-management/index.vue'),
    meta: {},
  },
  // {
  //   path: '/headend/streamManagement',
  //   name: Keys.STREAM_MANAGEMENT,
  //   component: () => import('../views/headend/stream-management/index.vue'),
  //   meta: {},
  // },
  {
    path: '/headend/epgManagement',
    name: Keys.EPG_MANAGEMENT,
    component: () => import('../views/headend/epg-management/index.vue'),
    meta: {},
  },
];

const router = createRouter({
  history: createWebHistory('/videoMartWebNew'),
  routes,
});

export default router;

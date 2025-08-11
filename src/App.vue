<template>
  <div id="app">
    <div>
      <router-link to="/videoCloud/assetList">资产列表</router-link> |
      <router-link to="/videoCloud/vodManagement">VOD管理</router-link> |
      <router-link to="/headend/sourceManagement">源管理</router-link> |
      <router-link to="/headend/epgManagement">EPG管理</router-link>
    </div>
    <div> <strong>当前路由:</strong> {{ route?.path || '/' }} </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { getBase } from './utils/base';

const router = useRouter();
const route = useRoute();
const base = getBase();

if (base?.bus) {
  base.bus.$on('newPage', (data: Record<string, unknown>) => {
    const page = (data.page as string) || '';
    router.push(`/${page}`);
  });
}
</script>

<template>
  <div id="app">
    <!-- 语言切换器 -->
    <div class="header">
      <div class="nav-links">
        <router-link to="/videoCloud/assetList">{{ $t('assetList') }}</router-link> |
        <router-link to="/videoCloud/vodManagement">{{ $t('vodManagement') }}</router-link> |
        <router-link to="/headend/sourceManagement">{{ $t('sourceManagement') }}</router-link> |
        <router-link to="/headend/epgManagement">{{ $t('epgManagement') }}</router-link>
      </div>
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { useRouter} from 'vue-router';
import { getBase } from './utils/base';


const router = useRouter();
const base = getBase();



if (base?.bus) {
  base.bus.$on('newPage', (data: Record<string, unknown>) => {
    const page = (data.page as string) || '';
    router.push(`/${page}`);
  });
}
</script>

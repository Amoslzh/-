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
      <LanguageSwitcher />
    </div>
    <div>测试element ui的语言有没有变 选了语言后刷新一下 模仿基座选语言后刷新应用</div>
    <el-date-picker
        type="date"
        placeholder="Pick a day"
      />
    <div class="current-route"> 
      <strong>当前路由:</strong> {{ route?.path || '/' }} 
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { getBase } from './utils/base';
import LanguageSwitcher from './components/LanguageSwitcher.vue';
import { useI18n } from 'vue-i18n'

const router = useRouter();
const route = useRoute();
const base = getBase();
const { t } = useI18n()

console.log( "测试看看管不管用"+ t('assetList'))

if (base?.bus) {
  base.bus.$on('newPage', (data: Record<string, unknown>) => {
    const page = (data.page as string) || '';
    router.push(`/${page}`);
  });
}
</script>

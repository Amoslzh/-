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
    
    <!-- 测试请求拦截器的按钮 -->
    <div class="test-interceptor" style="margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h3>测试请求拦截器</h3>
      <el-button type="primary" @click="testInterceptor">
        测试 getSourceTag API
      </el-button>
    </div>
    
    <div class="current-route"> 
      <strong>当前路由:</strong> {{ route?.path || '/' }} 
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { getBase } from './utils/base';
import LanguageSwitcher from './components/LanguageSwitcher.vue';
import { useI18n } from 'vue-i18n';
import { getSourceTag } from './api/source';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const base = getBase();
const { t } = useI18n();


console.log( "测试看看管不管用"+ t('assetList'))

// 测试请求拦截器的方法
const testInterceptor = async () => {


  try {

    await getSourceTag(); // unShowLoading = true
    ElMessage.success("请求成功")

    
  } catch (error: any) {
    ElMessage.error("请求失败")
  } finally {

  }
};

if (base?.bus) {
  base.bus.$on('newPage', (data: Record<string, unknown>) => {
    const page = (data.page as string) || '';
    router.push(`/${page}`);
  });
}
</script>

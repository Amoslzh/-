import { createApp } from 'vue';
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import App from './App.vue';
import router from './router';
import i18n, { getCurrentElementPlusLocale } from './locales';
import './styles/elementvar.scss';
import './styles/index.scss';


// 导入全局组件插件
import globalComponents from './plugins/global-components';
// 导入全局函数插件
import globalFunctions from './plugins/global-functions';
const pinia = createPinia()
const app = createApp(App);

// 注册全局组件
app.use(globalComponents);
// 注册全局函数
app.use(globalFunctions);

app.use(pinia)
app.use(router);
app.use(i18n);

// Element Plus 国际化静态配置 - 适合微应用环境（应用重启时重新初始化）
// 问了下基座 到时候支持多语言的时候，会刷新整个项目 所以这里直接静态配置element-plus的语言
app.use(ElementPlus, {
  locale: getCurrentElementPlusLocale(),
});



app.mount('#app');

// 卸载应用
window.unmount = () => {
  app.unmount();
};

import type { App } from 'vue'

// 手动导入所有组件
import SvgIcon from '../components/svg-icon.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import HelloWorld from '../components/HelloWorld.vue'
import breadcrumb from '@/components/breadcrumb.vue';
import PrimaryButton from '@/components/primary-button.vue';
import filterNode from '@/components/filter-node.vue';
import SvgButton from '@/components/svg-button.vue';
import pagination from '@/components/pagination';
import MultipleSelectOperation from '@/components/multiple-select-operation';
import tipText from '@/components/tipText.vue';

// 组件映射表
const components = {
  SvgIcon,
  LanguageSwitcher,
  HelloWorld,
  breadcrumb,
  "primary-button": PrimaryButton,
  filterNode,
  "svg-button": SvgButton,
  pagination,
  "multiple-select-operation": MultipleSelectOperation,
  tipText
}

export default {
  install(app: App) {
    // 注册所有组件
    Object.entries(components).forEach(([name, component]) => {
      app.component(name, component)
      console.log(`✅ 全局组件已注册: ${name}`)
    })
  }
}

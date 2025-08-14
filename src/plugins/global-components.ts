import type { App } from 'vue'

// 手动导入所有组件
import SvgIcon from '../components/svg-icon.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import HelloWorld from '../components/HelloWorld.vue'

// 组件映射表
const components = {
  SvgIcon,
  LanguageSwitcher,
  HelloWorld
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

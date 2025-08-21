import type { App } from 'vue'
import { errorCodeMessageMapping } from '../utils/index.js'

export default {
  install(app: App) {
    // 注册全局方法
    app.config.globalProperties.$errorCodeMessageMapping = errorCodeMessageMapping
    console.log('✅ 全局方法已注册: $errorCodeMessageMapping')
  }
}

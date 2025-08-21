import { createI18n } from 'vue-i18n'
import zh_Hans from './zh_Hans.json'
import en from './en.json'
import es from './es.json'
import pt from './pt.json'

// Element Plus 语言包
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import enUs from 'element-plus/es/locale/lang/en'
import esEs from 'element-plus/es/locale/lang/es'
import ptBr from 'element-plus/es/locale/lang/pt-br'

// 支持的语言列表
export const SUPPORT_LOCALES = ['zh_Hans', 'en', 'es', 'pt'] as const
export type SupportLocale = typeof SUPPORT_LOCALES[number]

// 语言配置
export const localeConfigs = {
  zh_Hans: {
    name: '简体中文',
    messages: zh_Hans,
    elementPlusLocale: zhCn
  },
  en: {
    name: 'English', 
    messages: en,
    elementPlusLocale: enUs
  },
  es: {
    name: 'Español',
    messages: es,
    elementPlusLocale: esEs
  },
  pt: {
    name: 'Português',
    messages: pt,
    elementPlusLocale: ptBr
  }
}



//到时候应该是取基座的localStorage  先暂时这么改
// 从本地存储获取用户设置的语言
function getStoredLocale(): SupportLocale | null {
  const stored = localStorage.getItem('user-locale')
  if (stored && SUPPORT_LOCALES.includes(stored as SupportLocale)) {
    return stored as SupportLocale
  }
  return null
}

// 设置语言到本地存储
export function setLocale(locale: SupportLocale) {
  localStorage.setItem('user-locale', locale)
  if (i18n.global.locale.value !== locale) {
    i18n.global.locale.value = locale
  }
}

// 获取当前Element Plus语言包 - 用于微应用环境的静态配置
export function getCurrentElementPlusLocale() {
  const currentLocale = getCurrentLocale()
  return localeConfigs[currentLocale].elementPlusLocale
}

// 获取当前语言
export function getCurrentLocale(): SupportLocale {
  return i18n.global.locale.value as SupportLocale
}

// 创建i18n实例
const i18n = createI18n({
  legacy: false, // 使用Composition API模式
  locale: getStoredLocale() || 'en', // 优先使用用户设置，否则使用浏览器默认
  fallbackLocale: 'en', // 回退语言
  messages: Object.fromEntries(
    Object.entries(localeConfigs).map(([key, config]) => [key, config.messages])
  ),
  globalInjection: true, // 全局注入$t函数
})

export default i18n

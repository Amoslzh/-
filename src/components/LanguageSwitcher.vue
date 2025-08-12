<template>
  <div class="language-switcher">
    <el-dropdown @command="handleLanguageChange">
      <span class="el-dropdown-link">
        {{ localeConfigs[currentLocale].name }}
        <el-icon class="el-icon--right">
          <arrow-down />
        </el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item 
            v-for="locale in SUPPORT_LOCALES" 
            :key="locale"
            :command="locale"
            :class="{ active: locale === currentLocale }"
          >
            {{ localeConfigs[locale].name }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown } from '@element-plus/icons-vue'
import { SUPPORT_LOCALES, localeConfigs, setLocale, type SupportLocale } from '../locales'

const { locale } = useI18n()

const currentLocale = computed(() => locale.value as SupportLocale)

const handleLanguageChange = (newLocale: SupportLocale) => {
  setLocale(newLocale)
  // 可以在这里添加其他语言切换后的逻辑
  console.log(`语言已切换到: ${localeConfigs[newLocale].name}`)
}
</script>

<style scoped>
.language-switcher {
  display: inline-block;
}

.el-dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
}

.el-dropdown-link:hover {
  color: var(--el-color-primary-light-3);
}

.active {
  color: var(--el-color-primary);
  font-weight: bold;
}
</style>

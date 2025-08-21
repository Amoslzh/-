import { useSourceManagementStore } from './source-management';
import { useEpgManagementStore } from './epg-management';

// 导出 store hooks
export { useSourceManagementStore, useEpgManagementStore };

/*
=== Vuex 到 Pinia 迁移映射 ===

导出变更:
- sourceStore → useSourceManagementStore
- epgStore → useEpgManagementStore

使用方式变更:
Vuex (之前):
  import { sourceStore, epgStore } from '@/stores/headend-access'
  // 直接使用 store 实例

Pinia (现在):
  import { useSourceManagementStore, useEpgManagementStore } from '@/stores/headend-access'
  // 在组件中调用 hook 获取 store 实例
  const sourceStore = useSourceManagementStore()
  const epgStore = useEpgManagementStore()

类型支持:
- 删除手动定义的接口，使用 Pinia 自动推导的类型
- 更简洁的代码，减少维护成本
- 享受 Pinia 内置的类型安全
*/

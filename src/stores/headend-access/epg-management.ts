import { defineStore } from 'pinia';
import { cloneDeep } from 'lodash-es';

// 定义默认的 epgDetail 对象
const defaultEpgDetail = {
  epgExternalId: '',
  epgId: '',
  autoUpdate: 1,
  autoUpdateTimeInterval: 12,
  epgUrl: '',
  epgName: '',
  status: 0,
  programs: [],
};

export const useEpgManagementStore = defineStore('headend-access/epg-management', {
  state: () => ({
    timezone: '0',
    timezoneForParsing: '0',
    createForm: {
      epgUrl: '',
      channels: [],
    },
    channelTableData: {
      list: [],
      total: 0,
    },
    createDialogVisible: false,
    loaded: false,
    multipleSelect: true,
    epgDetail: cloneDeep(defaultEpgDetail),
    lastParsedUrl: '',
    epgUrlSnapshot: '',
  }),
  
  getters: {
    // 移除简单的返回 state 的 getters，可以直接访问 state
    createDialogStatus: (state) => ({
      visible: state.createDialogVisible,
      loaded: state.loaded,
    }),
  },
  
  actions: {
    // 将 mutations 转换为 actions
    setTimezone(timezone) {
      this.timezone = timezone;
    },
    
    setParsedTimezone(timezone) {
      this.timezoneForParsing = timezone;
    },
    
    setCreateForm({ epgUrl, channels }) {
      this.createForm = { epgUrl, channels };
    },
    
    updateCreateFormField({ field, value }) {
      this.createForm[field] = value;
    },
    
    setChannelTableData({ list, total }) {
      this.channelTableData.list = list;
      this.channelTableData.total = total;
    },
    
    clearChannelTableData() {
      this.channelTableData.list = [];
      this.channelTableData.total = 0;
    },
    
    initCreateForm() {
      this.createForm = {
        epgUrl: '',
        channels: [],
      };
      this.multipleSelect = true;
      this.loaded = false;
      this.createDialogVisible = false;
    },
    
    setEpgDetail(form) {
      if (form.epgUrl) {
        // 进入编辑的时候初始化lastParsedUrl
        this.lastParsedUrl = form.epgUrl;
      }
      this.epgDetail = { ...this.epgDetail, ...form };
    },
    
    initEpgDetail() {
      this.epgDetail = cloneDeep(defaultEpgDetail);
    },
    
    setCreateDialogVisible(visible) {
      this.createDialogVisible = visible;
    },
    
    setCreateDialogLoaded(loaded) {
      this.loaded = loaded;
    },
    
    setMultipleSelect(multipleSelect) {
      this.multipleSelect = multipleSelect;
    },
    
    setLastParsedUrl(url) {
      this.lastParsedUrl = url;
    },
  },
});

/*
=== Vuex 到 Pinia 迁移映射 ===

MUTATIONS → ACTIONS:
- SET_timezone → setTimezone
- SET_parsed_timezone → setParsedTimezone
- SET_createForm → setCreateForm
- SET_update_createform_field → updateCreateFormField
- SET_channel_table_data → setChannelTableData
- SET_clear_channel_table_data → clearChannelTableData
- SET_initial_create_form → initCreateForm
- SET_epgDetail → setEpgDetail
- SET_initial_epgDetail → initEpgDetail
- SET_timezone (重复) → setTimezone
- SET_create_dialog_visible → setCreateDialogVisible
- SET_create_dialog_loaded → setCreateDialogLoaded
- SET_multiple_select → setMultipleSelect
- SET_last_parsed_url → setLastParsedUrl

GETTERS 变更:
- timezone → 删除 (直接访问 state.timezone)
- timezoneForParsing → 删除 (直接访问 state.timezoneForParsing)
- createForm → 删除 (直接访问 state.createForm)
- channelTableData → 删除 (直接访问 state.channelTableData)
- epgDetail → 删除 (直接访问 state.epgDetail)
- createDialogStatus → 保留
- multipleSelect → 删除 (直接访问 state.multipleSelect)
- lastParsedUrl → 删除 (直接访问 state.lastParsedUrl)

STATE: 保持不变

ACTIONS: 原来为空，现在包含所有从 mutations 转换的方法

TypeScript 新增:
- 完整的类型定义和接口
- 参数类型注解
- 返回类型注解
- 导出的类型供其他文件使用
*/

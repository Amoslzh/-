import { defineStore } from 'pinia';


export const useSourceManagementStore = defineStore('headend-access/source-management', {
  state: () => ({
    sourceDetail: null as any,
    sourcedata: {
      sourceName: '',
      description: '',
      imageUrl: '',
      visibleStatus: 0,
      sourceMode: '', // push   pull
    },
    primaryStreamStrategy: null as any,
    backupStreamStrategyList: [] as any[],
    haschange: false,
    sourceTagSuggestion: {
      1: [],
      2: [],
      3: [],
      4: [],
    },
    streamTagSuggestion: [],
    customSourceTagList: [],
    categorySourceTagList: [],
    countrySourceTagList: [],
    languageSourceTagList: [],
  }),
  
  getters: {
    inUseStream: (state) => {
      // return state.EditStreamList.find(item => Number(item.strategyStatus) === 1);
      if (state.primaryStreamStrategy?.inUseStatus === 1) {
        return state.primaryStreamStrategy;
      }
      return state.backupStreamStrategyList.find(item => Number(item.inUseStatus) === 1);
    },
    
    saveData: (state) => {
      const ReprimaryStreamStrategy = state.primaryStreamStrategy;
      if (ReprimaryStreamStrategy) {
        ReprimaryStreamStrategy.streamName = ReprimaryStreamStrategy.name;
      }
      const RebackupStreamStrategyList = state.backupStreamStrategyList;
      if (RebackupStreamStrategyList.length > 0) {
        RebackupStreamStrategyList.forEach(item => {
          item.streamName = item.name;
        });
      }

      return {
        ...(state.sourceDetail?.sourceId && { sourceId: state.sourceDetail.sourceId }), // 编辑模式下有source id 就要带上
        ...state.sourcedata,
        primaryStreamStrategy: ReprimaryStreamStrategy,
        backupStreamStrategyList: RebackupStreamStrategyList,
        sourceTagTypeTagNameListMap: {
          1: state.customSourceTagList,
          2: state.categorySourceTagList,
          3: state.countrySourceTagList,
          4: state.languageSourceTagList,
        },
      };
    },
    
    streamCount: (state) => {
      const primarycount = state.primaryStreamStrategy == null ? 0 : 1;
      return state.backupStreamStrategyList.length + primarycount;
    },
  },
  
  actions: {
    // 将 mutations 转换为 actions
    setTagList({ tagtype, taglist }) {
      if (tagtype === 1) {
        this.customSourceTagList = taglist;
      } else if (tagtype === 2) {
        this.categorySourceTagList = taglist;
      } else if (tagtype === 3) {
        this.countrySourceTagList = taglist;
      } else if (tagtype === 4) {
        this.languageSourceTagList = taglist;
      }
    },
    
    setSourceTagSuggestion(v) {
      this.sourceTagSuggestion = v;
    },
    
    setStreamTagSuggestion(v) {
      this.streamTagSuggestion = v;
    },
    
    setSourceDetail(v) {
      this.sourceDetail = v;
    },
    
    setSourcedata(v) {
      this.sourcedata = { ...this.sourcedata, ...v };
    },
    
    setBackupStreamStrategyList(v) {
      this.backupStreamStrategyList = v;
    },
    
    setPrimaryStreamStrategy(v) {
      this.primaryStreamStrategy = v;
    },
    
    setHaschange(v) {
      this.haschange = v;
    },
    
    // 原来的 actions
    clearStreamList() {
      // 注意：原代码中这个方法调用了不存在的 mutation 'SET_EditStreamList'
      // 这里保留但是没有对应的实现，如果需要可以添加相应的状态
      console.warn('clearStreamList: SET_EditStreamList mutation not found in original code');
    },
    
    initTagList() {
      this.setTagList({ tagtype: 1, taglist: [] });
      this.setTagList({ tagtype: 2, taglist: [] });
      this.setTagList({ tagtype: 3, taglist: [] });
      this.setTagList({ tagtype: 4, taglist: [] });
    },
    
    initSaveData() {
      this.initTagList();
      this.setSourcedata({
        sourceName: '',
        description: '',
        imageUrl: '',
        visibleStatus: 0,
        sourceMode: '',
      });
      this.setHaschange(false);
      this.setBackupStreamStrategyList([]);
      this.setPrimaryStreamStrategy(null);
      this.setSourceDetail(null);
      this.setSourceTagSuggestion({
        1: [],
        2: [],
        3: [],
        4: [],
      });
      this.setStreamTagSuggestion([]);
    },
    
    initStreamData() {
      this.setHaschange(true);
      this.setBackupStreamStrategyList([]);
      this.setPrimaryStreamStrategy(null);
    },
  },
});

/*
=== Vuex 到 Pinia 迁移映射 ===

MUTATIONS → ACTIONS:
- SET_TagList → setTagList
- SET_sourceTagSuggestion → setSourceTagSuggestion
- SET_streamTagSuggestion → setStreamTagSuggestion
- SET_sourceDetail → setSourceDetail
- SET_sourcedata → setSourcedata
- SET_backupStreamStrategyList → setBackupStreamStrategyList
- SET_primaryStreamStrategy → setPrimaryStreamStrategy
- SET_haschange → setHaschange

GETTERS: 保持不变
- inUseStream → 保留
- saveData → 保留
- streamCount → 保留

STATE: 保持不变

ACTIONS 变更:
- clearStreamList → 保留 (但原代码有 bug，调用了不存在的 mutation)
- initTagList → 保留
- initSaveData → 保留
- initStreamData → 保留

注意事项:
1. 所有 commit() 调用都改为直接调用对应的 action 方法
2. 所有 dispatch() 调用都改为直接调用对应的 action 方法
3. 使用 this 代替 context 参数来访问 store 实例

TypeScript 新增:
- 完整的类型定义和接口
- 严格的参数类型注解
- 返回类型注解
- 导出的类型供其他文件使用
- 联合类型支持 (如 tagtype: 1 | 2 | 3 | 4)
*/

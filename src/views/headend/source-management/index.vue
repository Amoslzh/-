<template>
  <div class="source_management_list_page">
    <!-- 页面面包屑 -->
    <!-- <button @click="showCustomImageDialog=true">go</button> -->
    <breadcrumb>
      <div class="top-operation">
        <!-- <primary-button type="info" :content="$t('export')" /> -->
        <primary-button
          type="primary"
          :content="$t('add')"
          svg-name="vm-add"
          @click="createSource"
        />
      </div>
    </breadcrumb>
    <!-- 搜索查询 -->
    <filterNode class="filter_node" :threshold="1310">
      <template #search>
        <el-col :span="4" class="filter_item filter_item_search">
          <div class="label">{{ $t('source') }}</div>
          <el-input
            ref="sourceNameInput"
            class="filter_input"
            v-model="filterData.sourceName"
            :placeholder="$t('pleaseEnter')"
            clearable
            @clear="handleSearch"
            @keyup.enter="handleSearch"
          >
            <template #append><el-button class="search_bt" @click="handleSearch"
              ><span class="append_node"
                ><svg-icon icon-class="vm-search" />{{ $t('search') }}</span
              ></el-button></template
            >
            <!-- <div  slot="append" class="append_node" @click="handleSearch"
                ><svg-icon icon-class="vm-search" /> {{ $t('search') }}</div
              > -->
          </el-input>
        </el-col>
      </template>
      <template #popover>
        <!-- <div class="min_filter_item">
          <div class="label">{{ $t('origin') }}</div>
          <el-select
            v-model="filterData.origin"
            :placeholder="$t('pleaseSelect')"
            clearable
            @change="handleSearch"
          >
            <el-option
              v-for="item in originOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div> -->

        <div class="min_filter_item">
          <div class="label">{{ $t('SourceTags') }}</div>
          <el-select
            v-model="filterData.SourceTags"
            :placeholder="$t('pleaseSelect')"
            clearable
            filterable
            multiple
            @change="handleSearch"
          >
            <el-option
              v-for="item in sourceTagSuggestion"
              :key="item.sourceTagId"
              :label="item.sourceTagName"
              :value="item.sourceTagName"
            >
            </el-option>
          </el-select>
        </div>

        <div class="min_filter_item">
          <div class="label">{{ $t('outputResolution') }}</div>
          <el-select
            v-model="filterData.resolutionTypeText"
            :placeholder="$t('pleaseSelect')"
            clearable
            multiple
            @change="handleSearch"
          >
            <el-option
              v-for="item in resolutionTypeTextOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>

        <div class="min_filter_item">
          <div class="label">{{ $t('sourceVisibility') }}</div>
          <el-select
            v-model="filterData.visibleStatus"
            :placeholder="$t('pleaseSelect')"
            clearable
            @change="handleSearch"
          >
            <el-option
              v-for="item in sourceVisibleStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>

        <div class="min_filter_item">
          <div class="label">{{ $t('Connection') }}</div>
          <el-select
            v-model="filterData.streamStatus"
            :placeholder="$t('pleaseSelect')"
            clearable
            @change="handleSearch(true)"
          >
            <el-option
              v-for="item in ConnectiveStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>

        <primary-button
          class="reset_bt"
          type="info"
          :content="$t('reset')"
          size="mini"
          @click="resetFilters"
        />
      </template>


      <el-col :span="4" class="filter_item">
        <div class="label">{{ $t('SourceTags') }}</div>
        <el-select
          v-model="filterData.SourceTags"
          :placeholder="$t('pleaseSelect')"
          clearable
          filterable
          multiple
          @change="handleSearch"
        >
          <el-option
            v-for="item in sourceTagSuggestion"
            :key="item.sourceTagId"
            :label="item.sourceTagName"
            :value="item.sourceTagName"
          >
          </el-option>
        </el-select>
      </el-col>

      <el-col :span="4" class="filter_item">
        <div class="label">{{ $t('outputResolution') }}</div>
        <el-select
          v-model="filterData.resolutionTypeText"
          :placeholder="$t('pleaseSelect')"
          clearable
          multiple
          @change="handleSearch"
        >
          <el-option
            v-for="item in resolutionTypeTextOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>

      <el-col :span="4" class="filter_item">
        <div class="label">{{ $t('sourceVisibility') }}</div>
        <el-select
          v-model="filterData.visibleStatus"
          :placeholder="$t('pleaseSelect')"
          clearable
          @change="handleSearch"
        >
          <el-option
            v-for="item in sourceVisibleStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>

      <el-col :span="4" class="filter_item">
        <div class="label">{{ $t('Connection') }}</div>
        <el-select
          v-model="filterData.streamStatus"
          :placeholder="$t('pleaseSelect')"
          clearable
          @change="handleSearch(true)"
        >
          <el-option
            v-for="item in ConnectiveStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <!-- <el-col :span="5" class="filter_item"> -->
      <!--   <div class="label">{{ $t('type') }}</div> -->
      <!--   <el-select -->
      <!--     v-model="filterData.sourceType" -->
      <!--     :placeholder="$t('pleaseSelect')" -->
      <!--     clearable -->
      <!--   > -->
      <!--     <el-option -->
      <!--       v-for="item in sourceTypeOptions" -->
      <!--       :key="item.value" -->
      <!--       :label="item.label" -->
      <!--       :value="item.value" -->
      <!--     > -->
      <!--     </el-option> -->
      <!--   </el-select> -->
      <!-- </el-col> -->

      <el-col :span="4" class="filter_item">
        <!-- <primary-button
          type="primary"
          :content="$t('search')"
          size="mini"
          :plain="true"
          @click="handleSearch"
        /> -->
        <primary-button type="info" :content="$t('reset')" size="mini" @click="resetFilters" />
      </el-col>
    </filterNode>

    <!-- source列表 -->
    <div class="videomart_list_table_box">
      <el-table
        :key="tableKey"
        ref="sourceTable"
        :data="sourceList"
        style="width: 100%"
        class="videomart_list_table"
        height="560px"
        @selection-change="handleSelectionChange"
        v-loading="tableloading"
        row-key="sourceId"
        :expand-row-keys="expandedKeys"
        @expand-change="handleExpandChange"
      >
        <el-table-column type="selection" />
        <el-table-column width="30px" type="expand">
          <template #default="props">
            <el-table
              :data="props.row.streamStrategyList"
              style="width: 100%"
              class="videomart_expand_table"
            >
              <el-table-column
                show-overflow-tooltip
                :label="$t('stream')"
                prop="name"
                class-name="stream_name_column"
              >
                <template #default="{ row }">
                  <div class="stream_name">{{ row.name || '-' }}</div>
                  <div class="stream_resolution">{{
                    (row.resolutionTypeText || []).join(' / ') || '-'
                  }}</div>
                </template>
              </el-table-column>

              <el-table-column :label="'Active'" width="180px">
                <template #default="{ row }">
                  <el-radio
                    v-model="row.inUseStatus"
                    @input="handleinUseStatus(row, props.row)"
                    :label="1"
                    >{{ '' }}</el-radio
                  >
                </template>
              </el-table-column>

              <el-table-column :label="'Default'" width="180px">
                <template #default="{ row }">
                  <el-radio
                    v-model="row.defaultStatus"
                    @input="handledefaultStatus(row, props.row)"
                    :label="1"
                    >{{ '' }}</el-radio
                  >
                </template>
              </el-table-column>

              <el-table-column :label="'Connection'" width="180px">
                <template #default="{ row }">
                  <span class="stream_id" :data-aliveStatus="queryStreamStatusById(row.streamId)">
                    {{
                      getOptionLabel(ConnectiveStatusOptions, queryStreamStatusById(row.streamId), {
                        value: 'label',
                        label: 'name',
                      })
                    }}</span
                  >
                </template>
              </el-table-column>

              <el-table-column
                :label="$t('operation')"
                width="180"
                align="center"
                fixed="right"
                class-name="operation_btn_column"
              >
                <!-- :disabled="queryStreamStatusById(row.streamId) !== 0" -->
                <template #default="{ row }">
                  <svg-button
                    svg-name="hd-play"
                    svg-bg="primary"
                    @click="handlePreviewStream(row)"
                  />
                  <svg-button
                    svg-name="vm-delete"
                    svg-bg="danger"
                    @click="handleDeleteStream(row, props.row)"
                    :disabled="props.row.streamNum <= 1"
                  />
                  <!-- <el-button size="mini" @click="handlePreviewStream(row)">预览</el-button>
                  <el-button size="mini" type="danger" @click="handleDeleteStream(row, props.row)" :disabled="props.row.streamNum <= 1">删除</el-button> -->
                </template>
              </el-table-column>
            </el-table>
          </template>
        </el-table-column>
        <el-table-column width="230px" :label="$t('source')" class-name="source_logo_column">
          <template #default="{ row }">
            <div class="source_logo">
              <!-- <gooseImage
                :src="row.imageFullUrl"
                label="sourceLogo"
                alt="source logo"
                class="source_logo_image"
                v-if="row.imageFullUrl"
              /> -->
              <img v-if="row.imageFullUrl" :src="row.imageFullUrl" alt="source logo" class="source_logo_image" />
              <svg-icon v-else icon-class="vm-default-logo"></svg-icon>
            </div>
            <div class="source_name">
              <!-- <div><tipText :text="row.sourceName"></tipText></div> -->
              <div>{{ row.sourceName }}</div>
              <div>Mode: {{ row.sourceMode }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column width="300" :label="$t('SourceTags')">
          <template #default="{ row }">
            <TableTagNode :taglist="row.sourceTagList" :containerWidth="266"></TableTagNode>
            <!-- <div>{{ (row.sourceTagList || []).map(tag => tag.sourceTagName).join(', ') }}</div> -->
          </template>
        </el-table-column>

        <!-- <el-table-column :label="$t('sourceID')" prop="sourceId" /> -->
        <!-- <el-table-column :label="$t('name')">
          <template #default="{ row }">
            <div class="title">{{ row.sourceName }}</div>
          </template>
        </el-table-column> -->
        <!-- <el-table-column :label="$t('type')"> -->
        <!--   <template slot-scope="{ row }"> -->
        <!--     {{ getOptionLabel(sourceTypeOptions, row.sourceType) }} -->
        <!--   </template> -->
        <!-- </el-table-column> -->
        <!-- <el-table-column :label="$t('origin')">
          <template #default="{ row }">
            {{ getOptionLabel(originOptions, row.origin) }}
          </template>
        </el-table-column>
        -->
        <el-table-column :label="$t('streams')">
          <template #default="{ row }">{{ row.streamNum || 0 }}</template>
        </el-table-column>
        <el-table-column :label="$t('outputResolution')">
          <template #default="{ row }">
            <span class="resolution-text">
              {{ (row.resolutionTypeText || []).join('|') || '-' }}
              <el-tooltip
                v-if="row.errMsg == '14011011'"
                :content="
                  $errorCodeMessageMapping({ errCode: '14011011', preventDefaultDialog: true })
                "
                placement="top"
                ><svg-icon size="small" icon-class="vm-question-outline"
              /></el-tooltip>
            </span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('sourceVisibility')">
          <template #default="{ row }">
            <!-- <el-tag
              class="videomart_tag"
              :type="StatusTagType(row.status)"
            > -->
            <el-tag
              class="videomart_tag"
              :type="StatusTagType(row.visibleStatus)"
              :color="StatusTagColor(row.visibleStatus)"
            >
              {{ getOptionLabel(sourceVisibleStatusOptions, row.visibleStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column :label="'Connection'">
          <template #default="{ row }">
            <span class="stream_id" :data-aliveStatus="row.streamStatus">{{
              getOptionLabel(ConnectiveStatusOptions, row.streamStatus)
            }}</span>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('operation')"
          width="180"
          align="center"
          fixed="right"
          class-name="operation_btn_column"
        >
          <template #default="{ row }">
            <svg-button
              :disabled="row.streamNum <= 0"
              svg-name="hd-play"
              svg-bg="primary"
              @click="handlePreviewSource(row)"
            />
            <!-- <el-button size="mini" :disabled="row.streamNum <= 0" @click="handlePreviewSource(row)">预览</el-button> -->
            <el-dropdown @command="command => moreOperation(command, row)">
              <span class="el-dropdown-link">
                <svg-button svg-name="hd-more" svg-bg="primary" />
                <!-- <el-button size="mini">更多</el-button> -->
              </span>
              <template #dropdown><el-dropdown-menu>
                <template v-for="item in sourceOperations" :key="item.command">
                  <el-tooltip
                    :content="item.tooltip"
                    placement="left"
                    :disabled="!item.disable(row.visibleStatus, row.sourceType)"
                  >
                    <span>
                      <el-dropdown-item
                        :command="item.command"
                        :disabled="item.disable(row.visibleStatus, row.sourceType)"
                      >
                        {{ item.label(row.visibleStatus, row.sourceType) }}
                      </el-dropdown-item>
                    </span>
                  </el-tooltip>
                </template>
              </el-dropdown-menu></template>
            </el-dropdown>
          </template>
        </el-table-column>
        <!-- 嵌套的子表格 -->
      </el-table>
      <multiple-select-operation
        :dialog-visible="multipleSelectVisible"
        :selected-count="selectedCount"
        @close="closeMultiHandle"
      >
        <el-button
          v-for="button in multiOperations"
          :key="button.command"
          class="operation_btn"
          @click="handleMultiClick(button.command)"
        >
          {{ button.label }}
        </el-button>
      </multiple-select-operation>
    </div>
    <pagination
      :current="pageData.pageNum"
      :total-num="pageData.totalCount"
      :page-size="pageData.pageSize"
      @size-change="size => pageChange(size, 'size')"
      @current-change="order => pageChange(order, 'order')"
    />
    <!-- <el-pagination
      :current-page="pageData.pageNum"
      :total="pageData.totalCount"
      :page-size="pageData.pageSize"
      @size-change="size => pageChange(size, 'size')"
      @current-change="order => pageChange(order, 'order')"
      layout="total, sizes, prev, pager, next, jumper"
    /> -->
    <!-- <operationalSourceDrawer
      ref="sourceDrawer"
      :drawer-visible="sourceDrawerVisible"
      :edit-source-id="curSourceId"
      :edit-source-type="curSourceType"
      @closeDrawer="closeEditDrawer"
      @delete="removeSource"
    /> -->
    <!-- <notification-box
      v-if="notificationBoxVisible"
      :visible.sync="notificationBoxVisible"
      :message-title="notificationTitle"
      @close="notificationBoxVisible = false"
      @confirm="handleMultiOperation"
    >
      <div class="notice-content">{{ notificationContent }}</div>
    </notification-box> -->

    <!-- <sourcePlayerDialog
      v-if="sourcePlayerVisible"
      :play-vod-dialog-visible="sourcePlayerVisible"
      :asset-url="'https://s3.us-west-2.amazonaws.com/gtt-vod-video-dev-s3/c-cvqt4cgp4oo1np4vbacg/vod-assets/d006q3o9g660dqboabdg/d006q3o9g660dqboabdg.mp4'"
      @closePlayingDialog="sourcePlayerVisible = false"
      :info="previewInfo"
      :playingVodTitle="playingVodTitle"
    /> -->

    <!-- <video-previewer v-if="previewInfo" :info="previewInfo" /> -->
  </div>
</template>

<script>
import debounce from 'lodash-es/debounce';

// import operationalSourceDrawer from './components/operational-source-drawer.vue';
// import customImage from '@/components/custom-config-image/custom.vue';
// import sourcePlayerDialog from './components/source-player-dialog.vue';
import TableTagNode from './components/TableTagNode.vue';
import {
  // getSourceList,
  deleteSource,
  batchRemoveSource,
  batchUpdateSourceStatus,
  // copySource,
  // previewSource,
  UpdateSourceStatus,
  getSourceTag,
} from '@/api/source.js';
// import { getPicUrl } from '@/api/resource';

import {
  originOptions,
  sourceTypeOptions,
  sourceStatusOptions,
  sourceVisibleStatusOptions,
  sourceOperations,
  multiOperations,
  sourceMultiOperationNotice,
  ConnectiveStatusOptions,
  resolutionTypeTextOptions,
} from './config';
import { eventBus } from './config/bus';
// import { vmBus } from '@/utils/bus';

// import { sourceStore } from '@/store/appStore/headend-access';
import SvgIcon from '@/components/svg-icon.vue';
// import {
//   batchModifyStreamStatus,
//   previewStream,
//   queryStreamStatus,
//   removeStream,
// } from '@/api/stream';

export default {
  name: 'SourceManagement',
  components: {
    // operationalSourceDrawer,
    // sourcePlayerDialog,
    SvgIcon,
    // customImage,
    TableTagNode,
  },
  data() {
    return {
      SearchSelect: '',
      tableKey: 0,
      expandedKeys: [],
      StreamStatusMap: new Map(),
      showCustomImageDialog: false,
      // sourceStore,
      tableloading: false,
      sourcePlayerVisible: false,
      playingVodTitle: '', //预览时的标题

      sourceTagSuggestion: [],
      filterData: {
        sourceName: '',
        visibleStatus: '',
        streamStatus: '', // 连接状态
        resolutionTypeText: '',
        SourceTags: [],
        // sourceType: '',
        // origin: '',
        // status: '',
      },
      originOptions: originOptions,
      sourceTypeOptions: sourceTypeOptions,
      sourceStatusOptions: sourceStatusOptions,
      sourceVisibleStatusOptions: sourceVisibleStatusOptions,
      ConnectiveStatusOptions,
      resolutionTypeTextOptions,
      sourceList: [],
      pageData: {
        totalCount: 0,
        pageNum: 1,
        pageSize: 20,
      },
      multipleSelectVisible: false,
      selectedCount: 0,
      selectedSources: [],
      selectedIds: [],
      selectDefaultStream: [],
      sourceOperations: sourceOperations,
      sourceDrawerVisible: false,
      curSourceId: null,
      curSourceType: null,
      multiOperations: multiOperations,
      multiCommand: 0,
      notificationBoxVisible: false,
      previewInfo: null,
    };
  },
  computed: {
    allupdate() {
      if (this.filterData.streamStatus || this.filterData.streamStatus === 0) {
        return true;
      } else {
        return false;
      }
    },
    StatusTagType() {
      return type => {
        const StatusTypeOptions = {
          0: 'info',
          1: 'success',
          2: '',
          3: 'danger',
        };
        return StatusTypeOptions[type];
      };
    },
    StatusTagColor() {
      return type => {
        const options = {
          0: '#EDEFF6',
          1: '#EBFAF4',
          2: '#E1F8FC',
          3: '#FCEDF0',
        };
        return options[type];
      };
    },
    notificationTitle() {
      return sourceMultiOperationNotice().get(this.multiCommand).title;
    },
    notificationContent() {
      return sourceMultiOperationNotice({ count: this.selectedCount }).get(this.multiCommand)
        .content;
    },
  },
  created() {
    // 初始化查询soure list
    this.querySourceList();
    // eventBus.$on('preview-info', (previewInfo, playingVodTitle = '') => {
    //   this.playingVodTitle = playingVodTitle;
    //   this.previewInfo = previewInfo;
    //   this.sourcePlayerVisible = true;
    // });
  },
  mounted() {
    window.addEventListener('resize', this.resizetable);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizetable);
    // eventBus.$off('preview-info');
  },
  methods: {
    test() {
      console.log('ddd', this.filterData.SourceTags);
    },
    handleExpandChange(row, expandedRows) {
      this.expandedKeys = expandedRows.map(item => item.sourceId);
    },
    async handleDeleteStream(row, source) {
      // const data = {
      //   streamId: row.streamId,
      //   sourceId: source.sourceId,
      // };
      // try {
      //   await removeStream(data);
      //   // 提示删除成功，并重新查询数据
      //   this.$message({
      //     message: this.$t('streamManagementNotificationDeleteSuccess'),
      //     type: 'success',
      //   });
      //   this.querySourceList();
      // } catch (e) {}
      console.log('删除流功能暂未实现', row, source);
    },
    async handlePreviewStream(row) {
      // try {
      //   const { result } = await previewStream({
      //     streamId: row.streamId,
      //   });

      //   const payload = {
      //     info: result,
      //     playingVodTitle: row.name,
      //   };

      //   vmBus.$emit('preview', payload);

      //   // getBase().bus.emit('ActivePlayer',{
      //   //   info:result
      //   // })
      //   // this.previewInfo = result;
      //   // this.sourcePlayerVisible = true;
      // } catch (e) {
      //   console.error('kslso error', e);
      //   this.$errorCodeMessageMapping({
      //     errCode: e.data?.errCode,
      //   });
      // }
      console.log('预览流功能暂未实现', row);
    },
    async handleinUseStatus(row, source) {
      console.log('source', source);

      // try {
      //   const data = {
      //     sourceStreamStatusRequestDTOList: [
      //       {
      //         streamId: row.streamId,
      //         sourceId: source.sourceId,
      //         inUseStatus: 1,
      //       },
      //     ],
      //   };
      //   await batchModifyStreamStatus(data);
      //   this.$message({
      //     message: this.$t('streamManagementNotificationEnableSuccess'),
      //     type: 'success',
      //   });
      //   source.streamStrategyList.forEach(item => {
      //     item.inUseStatus = 0;
      //   });
      //   row.inUseStatus = 1;
      //   this.querySourceList();
      // } catch (error) {
      //   console.error('handleinUseStatus error', error);
      //   row.inUseStatus = 0;
      // }
      console.log('设置使用状态功能暂未实现', row);
    },
    // 设为primary
    async handledefaultStatus(row, source) {
      // try {
      //   const data = {
      //     sourceStreamStatusRequestDTOList: [
      //       {
      //         streamId: row.streamId,
      //         sourceId: source.sourceId,
      //         defaultStatus: 1,
      //       },
      //     ],
      //   };
      //   await batchModifyStreamStatus(data);
      //   this.$message({
      //     message: this.$t('streamManagementNotificationEnableSuccess'),
      //     type: 'success',
      //   });
      //   source.streamStrategyList.forEach(item => {
      //     item.defaultStatus = 0;
      //   });
      //   row.defaultStatus = 1;
      //   this.querySourceList();
      // } catch (error) {
      //   row.defaultStatus = 0;
      // }
      console.log('设置默认状态功能暂未实现', row, source);
    },
    async handleCustomOK(file) {
      console.log(file);
    },
    resizetable: debounce(function () {
      setTimeout(() => {
        this.$refs.sourceTable?.doLayout();
      }, 100);
    }, 150),
    // 匹配option中的变量
    getOptionLabel(optionList, value) {
      if (!optionList || !optionList.length) {
        return '';
      }
      const item = optionList.find(option => option.value === value);
      return item?.label || '';
    },
    initQueryParams(clear) {
      this.pageData.pageNum = 1;
      if (clear) {
        Object.keys(this.filterData).forEach(key => {
          this.filterData[key] = '';
        });
      }
    },
    async JoinStreamStatus(list) {
      // const sourceIdList = list.map(item => item.sourceId);
      // const data = {
      //   sourceIdList,
      // };
      // const newlist = this.$ld.cloneDeep(list);
      // try {
      //   const res = await queryStreamStatus(data);
      //   const streamStatuslist = res.result || [];
      //   this.sourceList = newlist.map((item, index) => {
      //     if (streamStatuslist?.[index]) {
      //       item.streamStatus = streamStatuslist[index].streamStatus;
      //     }
      //     return item;
      //   });
      //   console.log('list', this.sourceList);
      // } catch (error) {}
      // 暂时不查询流状态
      this.sourceList = list;
    },
    async initStreamStatusMap(sourceList) {
      this.StreamStatusMap.clear();
      // const allStreamIds = sourceList.flatMap(item =>
      //   item.streamStrategyList.map(strategy => strategy.streamId),
      // );
      // const uniqueStreamIds = [...new Set(allStreamIds)];

      // const data = {
      //   streamIdList: uniqueStreamIds,
      // };

      // try {
      //   const res = await queryStreamStatus(data);
      //   const streamStatuslist = res.result || [];
      //   streamStatuslist.forEach(item => {
      //     this.StreamStatusMap.set(item.streamId, item.streamStatus);
      //   });
      //   console.log('StreamStatusMap', this.StreamStatusMap);
      //   this.tableKey += 1;
      //   // map更新后重新刷新一下table 不然流的connection可能会不更新
      // } catch (error) {
      //   console.error('initStreamStatusMap error', error);
      // }
      // 暂时不查询流状态，默认设置为正常
      this.tableKey += 1;
    },
    queryStreamStatusById(streamId) {
      if (this.StreamStatusMap.has(streamId)) {
        return this.StreamStatusMap.get(streamId); // 0 normal 1 error 2 N/A
      }
      return 2; // 找不到时返回 N/A
    },
    async querySourceTag() {
      let tagres = await getSourceTag(true);
      this.sourceTagSuggestion = [
        ...(tagres.result?.[1] || []),
        ...(tagres.result?.[2] || []),
        ...(tagres.result?.[3] || []),
        ...(tagres.result?.[4] || []),
      ];
      //sourceTagName是一样的就视为相同数据 利用 Map 对同名键自动去重的特性，通过 Map.values() 获取去重后的对象
      this.sourceTagSuggestion = [
        ...new Map(this.sourceTagSuggestion.map(item => [item.sourceTagName, item])).values(),
      ];
    },
    sortByTagNames(orderArray, dataArray) {
      // 创建一个映射，用于存储每个名称在顺序数组中的索引
      const orderMap = new Map();
      orderArray.forEach((name, index) => {
        orderMap.set(name, index);
      });

      // 将数据分为匹配顺序数组和不匹配的两部分
      const matched = [];
      const unmatched = [];

      dataArray.forEach(item => {
        if (orderMap.has(item.sourceTagName)) {
          matched.push(item);
        } else {
          unmatched.push(item);
        }
      });

      // 对匹配的部分按照orderArray的顺序排序
      matched.sort((a, b) => {
        return orderMap.get(a.sourceTagName) - orderMap.get(b.sourceTagName);
      });

      // 合并两部分并返回结果
      return [...matched, ...unmatched];
    },
    // 查询source list
    querySourceList() {
      if (this.tableloading) {
        return;
      }
      this.tableloading = true;
      this.querySourceTag();

      // const { pageNum, pageSize } = this.pageData;

      // getSourceList(pageNum, pageSize, { ...this.filterData }, this.allupdate)
      //   .then(res => {
      //     this.pageData.totalCount = res.totalCount;
      //     if (Math.ceil(res.totalCount / pageSize) < pageNum && pageNum > 1) {
      //       this.pageChange(pageNum - 1, 'order');
      //     } else {
      //       this.sourceList = this.formatSourceData(res.result || []);
      //     }

      //     //把筛选的tag放前面
      //     this.sourceList.forEach(item => {
      //       item.sourceTagList = this.sortByTagNames(
      //         this.filterData.SourceTags || [],
      //         item.sourceTagList,
      //       );
      //     });

      //     this.initStreamStatusMap(this.sourceList);

      //     //筛选Connectiond的时候 需要全部查一遍状态再筛选 不筛选 就查当前页的
      //     !this.allupdate && this.JoinStreamStatus(this.sourceList);
      //     this.tableloading = false;
      //   })
      //   .catch(e => {
      //     console.error('getSourceList error', e);
      //     this.$errorCodeMessageMapping({
      //       errCode: e.data?.errCode,
      //       defaultMsg: this.$t('getSourceListError'),
      //     });
      //     this.tableloading = false;
      //   });
      
      // 暂时返回模拟数据
      setTimeout(() => {
        this.sourceList = [
          {
            sourceId: 1,
            sourceName: 'CCTV-1综合',
            sourceMode: 'Live',
            imageFullUrl: 'https://picsum.photos/72/40?random=1',
            sourceTagList: [
              { sourceTagId: 1, sourceTagName: '央视', sourceTagType: 2 },
              { sourceTagId: 2, sourceTagName: '综合', sourceTagType: 2 },
              { sourceTagId: 3, sourceTagName: 'HD', sourceTagType: 1 }
            ],
            streamNum: 3,
            resolutionTypeText: ['1080p', '720p'],
            visibleStatus: 1, // 在线
            streamStatus: 0, // 正常连接
            errMsg: '',
            streamStrategyList: [
              {
                streamId: 101,
                name: 'CCTV-1 主流',
                resolutionTypeText: ['1080p'],
                inUseStatus: 1,
                defaultStatus: 1
              },
              {
                streamId: 102,
                name: 'CCTV-1 备用流',
                resolutionTypeText: ['720p'],
                inUseStatus: 0,
                defaultStatus: 0
              },
              {
                streamId: 103,
                name: 'CCTV-1 移动流',
                resolutionTypeText: ['480p'],
                inUseStatus: 0,
                defaultStatus: 0
              }
            ]
          },
          {
            sourceId: 2,
            sourceName: '湖南卫视',
            sourceMode: 'Live',
            imageFullUrl: 'https://picsum.photos/72/40?random=2',
            sourceTagList: [
              { sourceTagId: 4, sourceTagName: '卫视', sourceTagType: 2 },
              { sourceTagId: 5, sourceTagName: '娱乐', sourceTagType: 2 }
            ],
            streamNum: 2,
            resolutionTypeText: ['1080p'],
            visibleStatus: 1,
            streamStatus: 1, // 连接错误
            errMsg: '',
            streamStrategyList: [
              {
                streamId: 201,
                name: '湖南卫视 主流',
                resolutionTypeText: ['1080p'],
                inUseStatus: 1,
                defaultStatus: 1
              },
              {
                streamId: 202,
                name: '湖南卫视 备用流',
                resolutionTypeText: ['720p'],
                inUseStatus: 0,
                defaultStatus: 0
              }
            ]
          },
          {
            sourceId: 3,
            sourceName: '东方卫视',
            sourceMode: 'VOD',
            imageFullUrl: '',
            sourceTagList: [
              { sourceTagId: 6, sourceTagName: '卫视ddddddd', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: '新闻', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: '新闻', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'ss', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'dd', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'ss', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'dd', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'dd', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'ss', sourceTagType: 2 },
              { sourceTagId: 7, sourceTagName: 'dd', sourceTagType: 2 },
            ],
            streamNum: 1,
            resolutionTypeText: ['720p'],
            visibleStatus: 0, // 离线
            streamStatus: 2, // N/A
            errMsg: '14011011',
            streamStrategyList: [
              {
                streamId: 301,
                name: '东方卫视 唯一流',
                resolutionTypeText: ['720p'],
                inUseStatus: 1,
                defaultStatus: 1
              }
            ]
          },
          {
            sourceId: 4,
            sourceName: 'HBO Max',
            sourceMode: 'Live',
            imageFullUrl: 'https://picsum.photos/72/40?random=4',
            sourceTagList: [
              { sourceTagId: 8, sourceTagName: '海外', sourceTagType: 3 },
              { sourceTagId: 9, sourceTagName: '电影', sourceTagType: 2 },
              { sourceTagId: 10, sourceTagName: '4K', sourceTagType: 1 }
            ],
            streamNum: 4,
            resolutionTypeText: ['4K', '1080p', '720p'],
            visibleStatus: 1,
            streamStatus: 0,
            errMsg: '',
            streamStrategyList: [
              {
                streamId: 401,
                name: 'HBO Max 4K流',
                resolutionTypeText: ['4K'],
                inUseStatus: 1,
                defaultStatus: 1
              },
              {
                streamId: 402,
                name: 'HBO Max HD流',
                resolutionTypeText: ['1080p'],
                inUseStatus: 0,
                defaultStatus: 0
              },
              {
                streamId: 403,
                name: 'HBO Max 标清流',
                resolutionTypeText: ['720p'],
                inUseStatus: 0,
                defaultStatus: 0
              },
              {
                streamId: 404,
                name: 'HBO Max 移动流',
                resolutionTypeText: ['480p'],
                inUseStatus: 0,
                defaultStatus: 0
              }
            ]
          },
          {
            sourceId: 5,
            sourceName: 'BBC News',
            sourceMode: 'Live',
            imageFullUrl: 'https://picsum.photos/72/40?random=5',
            sourceTagList: [
              { sourceTagId: 11, sourceTagName: '海外', sourceTagType: 3 },
              { sourceTagId: 12, sourceTagName: '新闻', sourceTagType: 2 },
              { sourceTagId: 13, sourceTagName: '英语', sourceTagType: 4 }
            ],
            streamNum: 0,
            resolutionTypeText: [],
            visibleStatus: 2, // 待审核
            streamStatus: 2,
            errMsg: '',
            streamStrategyList: []
          }
        ];
        this.pageData.totalCount = 5;
        this.tableloading = false;
      }, 500);
    },
    formatSourceData(list) {
      // 构造日期字符串并按日期降序排序
      list.forEach((item, index) => {
        list[index].timeStamp = item.updateTime ? new Date(item.updateTime).getTime() : 0;
        // list[index].logo = getPicUrl(item.imageUrl || '');
        list[index].logo = item.imageUrl || '';
      });
      return list;
    },
    // 分页切换
    pageChange(num, type) {
      if (this.selectedIds.length) {
        this.clearSelect();
      }
      switch (type) {
        case 'size':
          this.pageData.pageSize = num;
          this.querySourceList();
          break;
        case 'order':
          this.pageData.pageNum = num;
          this.querySourceList();
          break;
      }
    },
    createSource() {
      this.clearCurSource();
      // 清空编辑弹窗遗留信息
      // this.$refs.sourceDrawer.initSourceInfo();
      this.sourceDrawerVisible = true;
    },
    handleSearch(allupdate = false) {
      // let all = false;
      // //allupdate 有可能是鼠标事件event
      // this.$ld.isBoolean(allupdate) && (all = allupdate);

      // if (this.filterData.streamStatus || this.filterData.streamStatus === 0) {
      //   all = true;
      // }

      this.initQueryParams(false);
      this.querySourceList();
    },
    resetFilters() {
      this.initQueryParams(true);
      this.querySourceList();
    },
    clearCurSource() {
      this.curSourceId = null;
      this.curSourceType = null;
    },
    moreOperation(command, row) {
      switch (command) {
        case 1:
          // copy
          this.OnOrOffSourceItem(row);
          break;
        case 2:
          // edit
          this.editsourceItem(row);
          break;
        case 3:
          // delete
          // this.removeSource(row);
          this.openremoveSource(row);
          break;
      }
    },
    async OnOrOffSourceItem(source) {
      const { sourceId, visibleStatus } = source;
      try {
        // await copySource(sourceId);

        // 原本时上线就下线
        if (visibleStatus === 1) {
          await UpdateSourceStatus(sourceId, 0);
          this.$message({
            message: this.$t('SuccessfullyOffline'),
            type: 'success',
          });
        } else if (visibleStatus === 0) {
          await UpdateSourceStatus(sourceId, 1);
          this.$message({
            message: this.$t('SuccessfullyOnline'),
            type: 'success',
          });
        }

        this.querySourceList();
      } catch (e) {
        // this.$errorCodeMessageMapping({
        //   errCode: e.data?.errCode,
        //   defaultMsg: this.$t('operateErrorTir'),
        // });
      }
    },
    async copySourceItem(source) {
      // const { sourceId } = source;
      // try {
      //   await copySource(sourceId);
      //   // 提示删除成功，并重新查询数据
      //   this.$message({
      //     message: this.$t('copySourceSuccess', { count: 1 }),
      //     type: 'success',
      //   });
      //   this.querySourceList();
      // } catch (e) {
      //   this.$errorCodeMessageMapping({
      //     errCode: e.data?.errCode,
      //     defaultMsg: this.$t('operateErrorTir'),
      //   });
      // }
      console.log('复制源功能暂未实现', source);
    },
    editsourceItem(source) {
      // 清空编辑弹窗遗留信息
      // this.$refs.sourceDrawer.initSourceInfo();
      this.curSourceId = source.sourceId;
      this.curSourceType = source.sourceType;
      this.sourceDrawerVisible = true;
    },
    async removeSource(source) {
      const data = {
        sourceId: source.sourceId,
        sourceType: source.sourceType,
      };
      try {
        await deleteSource(data);
        // 提示删除成功，并重新查询数据
        this.$message({
          message: this.$t('deleteSourceSuccess', { count: 1 }),
          type: 'success',
        });
        this.querySourceList(true);
      } catch (e) {
        // this.$errorCodeMessageMapping({
        //   errCode: e.data?.errCode,
        //   defaultMsg: this.$t('operateErrorTip'),
        // });
      }
    },
    openremoveSource(row) {
      this.$confirm(this.$t('confirmdeletesource', { name: row.sourceName }), '', {
        confirmButtonText: this.$t('confirm'),
        cancelButtonText: this.$t('cancel'),
        type: 'warning',
      })
        .then(() => {
          this.removeSource(row);
        })
        .catch(() => {});
    },
    handleSelectionChange(selection) {
      this.getSeletedSources(selection);
      if (this.selectedCount && !this.multipleSelectVisible) {
        this.multipleSelectVisible = true;
      } else if (!this.selectedCount && this.multipleSelectVisible) {
        this.multipleSelectVisible = false;
      }
    },
    // 获取选中的source信息和数量
    getSeletedSources(list) {
      this.selectedSources = list;
      const idList = list.map(source => {
        return source.sourceId;
      });

      const defaultstream = list.map(source => {
        return {
          sourceId: source.sourceId,
          streamId: source.streamStrategyList?.find(item => item.defaultStatus === 1)?.streamId,
          inUseStatus: 1,
        };
      });

      this.selectDefaultStream = defaultstream;

      console.log('selectDefaultStream', this.selectDefaultStream);

      this.selectedIds = idList;
      this.selectedCount = idList.length;
    },
    // 批量操作
    handleMultiClick(command) {
      this.notificationBoxVisible = true;
      this.multiCommand = command;
    },
    handleMultiOperation() {
      this.notificationBoxVisible = false;
      switch (this.multiCommand) {
        case 1:
          // 批量上线 online
          this.batchOnlineSource();
          break;
        case 2:
          // 批量下线 offline
          this.batchOfflineSource();
          break;
        case 3:
          // 批量删除 delete
          this.batchRemoveSource();
          break;
        case 4:
          // 批量设置source的默认流为active
          this.batchSwitchDefaultStream();
          break;
        default:
          // 关闭多选弹窗，取消多选
          this.closeMultiHandle();
          break;
      }
    },
    // 取消选中
    clearSelect() {
      this.$refs.sourceTable.clearSelection();
    },
    // 关闭多选操作弹窗
    closeMultiHandle() {
      this.multipleSelectVisible = false;
      this.clearSelect();
    },
    batchSwitchDefaultStream() {
      // const data = this.selectDefaultStream;
      // batchModifyStreamStatus({
      //   sourceStreamStatusRequestDTOList: data,
      // }).then(
      //   res => {
      //     const successCount = res.result?.successCount;
      //     const totalCount = res.result?.totalCount;
      //     this.$message({
      //       message: this.$t('sucesssbatchSwitchDefaultStream', { successCount, totalCount }),
      //       type: 'success',
      //     });
      //     this.closeMultiHandle();
      //     this.querySourceList();
      //   },
      //   e => {
      //     // this.$errorCodeMessageMapping({
      //     //   errCode: e.data?.errCode,
      //     //   defaultMsg: this.$t('operateErrorTip'),
      //     // });
      //   },
      // );
      console.log('批量切换默认流功能暂未实现');
      this.closeMultiHandle();
    },
    batchOnlineSource() {
      batchUpdateSourceStatus(this.selectedIds, 1).then(
        res => {
          const successCount = res.result?.successCount;
          const totalCount = res.result?.totalCount;
          this.$message({
            message: this.$t('sourceOnlineTip', { successCount, totalCount }),
            type: 'success',
          });
          this.closeMultiHandle();
          this.querySourceList();
        },
        e => {
          // this.$errorCodeMessageMapping({
          //   errCode: e.data?.errCode,
          //   defaultMsg: this.$t('operateErrorTip'),
          // });
          console.error('操作错误', e);
        },
      );
    },
    batchOfflineSource() {
      batchUpdateSourceStatus(this.selectedIds, 0).then(
        res => {
          const successCount = res.result?.successCount;
          const totalCount = res.result?.totalCount;
          this.$message({
            message: this.$t('sourceOfflineTip', { successCount, totalCount }),
            type: 'success',
          });
          this.closeMultiHandle();
          this.querySourceList();
        },
        err => {
          // this.$message.error(this.$t('operateErrorTip'));
          console.error('操作错误', err);
        },
      );
    },
    batchRemoveSource() {
      const sourceList = this.selectedSources.map(item => {
        return {
          sourceId: item.sourceId,
          sourceType: item.sourceType,
        };
      });
      const data = {
        batchRemoveRequest: sourceList,
      };
      batchRemoveSource(data).then(
        res => {
          const count = res.result?.successCount;
          this.$message({
            message: this.$t('sourceDeleteTip', { count: count }),
            type: 'success',
          });
          this.querySourceList();
        },
        e => {
          // this.$errorCodeMessageMapping({
          //   errCode: e.data?.errCode,
          //   defaultMsg: this.$t('operateErrorTip'),
          // });
          console.error('操作错误', e);
        },
      );
    },
    closeEditDrawer(needFresh = false) {
      this.sourceDrawerVisible = false;
      needFresh && this.querySourceList();
    },
    async handlePreviewSource(row) {
      // try {
      //   const { result } = await previewSource({ sourceId: row.sourceId });
      //   // this.playingVodTitle = row?.sourceName;
      //   // this.previewInfo = result;
      //   // this.sourcePlayerVisible = true;

      //   const payload = {
      //     info: result,
      //     playingVodTitle: row?.sourceName,
      //   };

      //   vmBus.$emit('preview', payload);
      // } catch (e) {
      //   console.error('kslso error', e);
      //   this.$errorCodeMessageMapping({
      //     errCode: e.data?.errCode,
      //   });
      // }
      console.log('预览源功能暂未实现', row);
    },
  },
};
</script>
<style lang="scss" scoped>
.testimage {
  width: 80px;
}

.top-operation {
  display: flex;
  align-items: center;
}
.notice-content {
  word-break: normal; //英文单词换行时 不切割
}

//filter-----


:deep(.filter_node) {
  .filter_item {
    min-width: 220px;
  }
}
//filter-----end

:deep(.videomart_expand_table) {
  .el-table__inner-wrapper::before{
    content: none;
  }
  .stream_name_column {
    padding-left: 79px !important;
    .cell {
      padding-left: 0px !important;
    }

    .stream_name {
      color: #525766;
      font-size: 14px;
      font-weight: 300;
      line-height: 150%; /* 21px */
    }
    .stream_resolution {
      overflow: hidden;
      color: #989eb2;
      font-size: 12px;
      font-style: normal;
      font-weight: 300;
      line-height: 150%; /* 18px */
    }
  }
  &.el-table {
    font-size: 14px;
    font-weight: 300;
    color: $--color-text-dark1;
    thead {
      font-size: 14px;
      font-weight: 500;
      color: $--color-text-dark1;
    }
  }

  &.el-table::before {
    position: absolute;
    background-color: red;
    display: none;
    content: '';
    z-index: 1;
  }

  .el-checkbox__inner {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    border: 1px solid $--color-border-level2;
    &::after {
      height: 10px;
      left: 7px;
      width: 5px;
    }
  }
  .el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
    top: 8px;
  }
  th.el-table__cell {
    padding: 17.5px 12px;
    .cell {
      line-height: 21px;
      padding: 0px !important;
    }
    &.is-leaf {
      border-color: $--color-border-level3;
      background: #f8f9ff !important;
    }
  }

  td.el-table__cell {
    padding: 7px 0;
    border-color: $--color-border-level3;
    background: #f8f9ff !important;

    .cell {
      line-height: 17.07px;
      padding: 0 12px;
    }
    &.none_line_height .cell {
      line-height: 0px;
    }
  }
  .el-table__row:nth-last-of-type(1) {
    .el-table__cell {
      border-bottom: none;
    }
  }

  //展开表格icon样式
  td.el-table__expand-column {
    .cell {
      padding: 0 0 0 8px;
      .el-table__expand-icon {
        font-size: 17px;
        .el-icon.el-icon-arrow-right {
          margin-left: -9px;
          margin-top: -9px;
        }
      }
    }
  }
  .operation_btn_column .cell {
    display: flex;
    justify-content: center;
    gap: 0px;
  }
}

.videomart_list_table_box {
  position: relative;

  .stream_id {
    &::before {
      display: inline-block;
      margin-right: 8px;
      content: ' ';
      width: 8px;
      height: 8px;

      border-radius: 50%;
    }
    &[data-aliveStatus='0']::before {
      background-color: #25b882;
    }

    &[data-aliveStatus='1']::before {
      background-color: #ef5470;
    }

    &[data-aliveStatus='2']::before {
      background-color: #838ca6;
    }
  }

  .videomart_list_table {
    :deep(.el-table__expanded-cell) {
      padding: 0px !important;
    }

    .resolution-text {
      display: inline-flex;
      align-items: center;
      column-gap: 4px;
    }

    :deep(.source_logo_column) {
      .cell {
        display: flex;
        align-items: center;
        column-gap: 23px;
      }
    }

    .source_name {
      width: 100px;
    }
    .source_logo {
      width: 72px;
      height: 40px;
      overflow: hidden;
      .sv-body {
        width: 72px;
        height: 40px;
      }
      .source_logo_image {
        width: 72px;
        height: 40px;
      }
      img {
        width: 72px;
        height: 40px;
      }
      // padding: 6px 8px;
      border-radius: 8px;
      // border: 1px solid $--color-border-level3;
      // background-color: $--color-background1;
    }
    .operation_btn_column .cell {
      width: 40;
      height: 32;
      border-radius: 8px;
      .sv-body {
        width: 16px;
        height: 16px;
      }
    }
  }
}

:deep(.videomart_tag.el-tag.el-tag--warning) {
  color: #7c73e5 !important;
}
</style>

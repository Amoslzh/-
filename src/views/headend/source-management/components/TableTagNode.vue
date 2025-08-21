<template>
  <!-- 标签容器 -->
  <div ref="tagContainer" class="tag-container" :style="{ opacity: opacity }">
    <!-- 可见标签 -->
    <el-tag
      v-for="(tag, index) in tags"
      :key="tag.sourceTagId || tag.name || index"
      ref="tagElements"
      class="streamTag"
      v-show="index < visibleCount"
    >
      <svg-icon
        v-if="getTagicon(tag.sourceTagType)"
        :icon-class="getTagicon(tag.sourceTagType)"
        :pointer="false"
      ></svg-icon>
      <tipText :text="tag.tagname"></tipText>
    </el-tag>

    <!-- 省略号按钮（Popover触发点） -->
    <el-popover
      placement="top"
      trigger="hover"
      :disabled="popoverTags.length === 0"
      popper-class="tag-popover"
      :width="'auto'"
      v-if="visibleCount < tags.length"
    >
      <!-- 标签内容（根据showAllOnHover显示全部或只显示隐藏的） -->
      <template #default>
        <div class="hidden-tags-container">
          <el-tag v-for="(tag, index) in popoverTags" :key="tag.sourceTagId || tag.name || index" class="popoverTag">
            <svg-icon
              v-if="getTagicon(tag.sourceTagType)"
              :icon-class="getTagicon(tag.sourceTagType)"
              :pointer="false"
            ></svg-icon>
            <tipText :text="tag.tagname"></tipText>
          </el-tag>
        </div>
      </template>
      <!-- 省略号按钮 -->
      <template #reference>
        <el-icon v-show="popoverTags.length > 0" class="more-icon">
          <MoreFilled />
        </el-icon>
      </template>
    </el-popover>
  </div>
</template>

<script>
import svgIcon from '@/components/svg-icon.vue';
import { MoreFilled } from '@element-plus/icons-vue';
export default {
  components: { svgIcon, MoreFilled },
  props: {
    taglist: {
      type: Array,
      default: () => [],
    },
    containerWidth: {
      type: Number,
      default: 10000,
    },
    //是否会手动添加tag 若仅作展示 则false
    isadd: {
      type: Boolean,
      default: false,
    },
    // 悬浮省略号时是否显示全部标签（true: 显示全部，false: 只显示溢出的）
    showAllOnHover: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      //   tags: ['Spain', 'ES', 'NNN'], // 标签数据
      visibleCount: 1000, // 可见标签数量
      tagWidths: [], // 存储每个标签的宽度
      buttonWidth: 20, // 省略号按钮宽度（根据实际样式调整）
      opacity: 0, // 初始透明度设为0，计算完成后显示
      calculateTimer: null, // 防抖定时器
    };
  },
  computed: {
    // 可见标签数组
    tags() {
      return this.taglist.map(item => {
        return {
          ...item,
          tagname: item.sourceTagName || item.streamTagName || '-',
        };
      });
    },
    // 隐藏标签数组
    hiddenTags() {
      return this.tags.slice(this.visibleCount);
    },
    // 在popover中显示的标签（根据showAllOnHover决定）
    popoverTags() {
      return this.showAllOnHover ? this.tags : this.hiddenTags;
    },
  },
  mounted() {
    //延时计算 否则拿不到tag的实际宽度 用nexttick也不行
    setTimeout(() => {
      this.calculateVisibleTags();
    }, 500);
  },
  watch: {
    taglist: {
      handler() {
        // 当标签列表变化时重新计算（防抖）
        this.debouncedCalculate();
      },
      deep: true
    },
    containerWidth() {
      // 当容器宽度变化时重新计算（防抖）
      this.debouncedCalculate();
    }
  },
  beforeUnmount() {
    // 清理定时器
    if (this.calculateTimer) {
      clearTimeout(this.calculateTimer);
    }
  },
  methods: {
    // 防抖的计算方法
    debouncedCalculate() {
      if (this.calculateTimer) {
        clearTimeout(this.calculateTimer);
      }
      this.calculateTimer = setTimeout(() => {
        this.calculateVisibleTags();
      }, 150);
    },
    // 计算可见标签数量
    calculateVisibleTags() {
      console.log('calculateVisibleTags');
      
      // 如果没有标签，直接返回
      if (!this.tags || this.tags.length === 0) {
        this.visibleCount = 0;
        this.opacity = 1;
        return;
      }

      // 如果标签数量为1，直接显示
      if (this.tags.length === 1) {
        this.visibleCount = 1;
        this.opacity = 1;
        return;
      }

      this.$nextTick(() => {
        // 重置存储
        this.tagWidths = [];
        
        // 临时显示所有标签以进行准确测量
        this.visibleCount = this.tags.length;

        // 获取容器引用
        const container = this.$refs.tagContainer;
        if (!container) {
          this.opacity = 1;
          return;
        }

        // 等待DOM更新后再测量
        this.$nextTick(() => {
          // 获取所有标签元素 - 现在所有标签都应该是可见的
          const tagElements = container.querySelectorAll('.streamTag');

          if (tagElements.length === 0 || tagElements.length !== this.tags.length) {
            // 如果找不到标签元素或数量不匹配，延迟重试
            setTimeout(() => {
              this.calculateVisibleTags();
            }, 50);
            return;
          }

          // 计算每个标签宽度（包括gap）
          let totalWidth = 0;
          let newVisibleCount = this.tags.length;
          
          for (let index = 0; index < tagElements.length; index++) {
            const el = tagElements[index];
            const width = el.offsetWidth + 4; // 4px gap
            this.tagWidths[index] = width;
            totalWidth += width;

            // 动态计算可见数量（考虑按钮宽度）
            if (totalWidth + this.buttonWidth > this.containerWidth) {
              // 确保至少显示一个标签
              newVisibleCount = Math.max(1, index);
              break;
            }
          }
          
          // 设置最终的可见数量
          this.visibleCount = newVisibleCount;
          
          // 显示组件
          this.opacity = 1;
        });
      });
    },
    getTagicon(tagType) {
      // 根据标签内容返回对应的图标
      switch (tagType) {
        case 2:
          return 'vm-tag-category';
        case 3:
          return 'vm-tag-region';
        case 4:
          return 'vm-tag-lang';
        case 1:
          return 'vm-tag-custom';
        default:
          return '';
      }
    },
  },
};
</script>

<style lang="scss" scoped>
/* 标签容器 */
.tag-container {
  display: flex;
  column-gap: 4px;
  flex-wrap: nowrap;
  overflow: hidden;
  align-items: center;
  max-width: 100%; /* 根据实际需求调整 */

  .more-icon {
    color: #374980;
    cursor: pointer;
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    font-size: 14px;
    flex-shrink: 0;
    &:hover {
      background: #00000010;
    }
  }
}

/* 标签样式 */
.streamTag {
  border-radius: 8px;
  border: 1px solid #374980;
  background: #f1f5ff;
  max-width: 75px;
  :deep(.el-tag__content) {
    color: #374980;
    font-size: 12px;
    font-weight: 500;
    width: 100%;
    display: flex;
    align-items: center;
    column-gap: 3px;
    .sv-body {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
  }
}

.popoverTag {
  border-radius: 8px;
  border: 1px solid #374980;
  background: #f1f5ff;
  max-width: 290px;
  :deep(.el-tag__content) {
    color: #374980;
    font-size: 12px;
    font-weight: 500;
    width: 100%;
    display: flex;
    align-items: center;
    column-gap: 3px;
    .sv-body {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
  }
}

/* 省略号按钮 */
.ellipsis-button {
  flex-shrink: 0;
  width: 14px;
  padding: 0;
  min-width: auto;
  min-height: 32px;
}

.tag-popover .hidden-tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 300px; /* 根据实际需求调整 */
}
</style>

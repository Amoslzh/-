<template>
  <div class="filter_node_box">
    <el-row class="videomart_filter_box filter_node" ref="observedElement">
      <slot name="search"></slot>
      <template v-if="!minfilterShow">
        <slot></slot>
      </template>
      <el-col :span="2" class="filter_item" v-if="minfilterShow">
        <el-popover placement="bottom-start" :width="353" trigger="click">
          <template #reference>
            <el-button class="filter_bt">
              <div class="icon_button"><svg-icon icon-class="vm-filter" />Filter</div>
            </el-button>
          </template>
          <div class="min_filter_node">
            <slot name="popover"></slot>
          </div>
        </el-popover>
      </el-col>
    </el-row>
    <div class="flexend_box">
      <slot name="flexend"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'filterNode',
  props: {
    // 宽度阈值 小于就出现filter 每个 filter_item的min-width加起来 自己算
    threshold: {
      type: Number,
      default: 720,
    },
  },
  data() {
    return {
      observer: null,
      minfilterShow: true,
    };
  },
  mounted() {
    this.observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // 当宽度小于阈值时触发
        if (width < this.threshold) {
          this.minfilterShow = true;
        } else {
          this.minfilterShow = false;
        }
      }
    });

    if (this.$refs.observedElement) {
      // Vue 3 中对于 el-row，直接使用 $el 属性
      this.observer.observe(this.$refs.observedElement.$el || this.$refs.observedElement);
    }
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
};
</script>

<style lang="scss" scoped>
.videomart_filter_box {
  padding: 0;
}
.filter_node_box {
  padding: 16px;
  width: 100%;
  position: relative;
  align-items: center;
  .flexend_box {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    // bottom: 7px;
    z-index: 999;
  }
}
.min_filter_node {
  display: flex;
  width: 100%;
  flex-direction: column;
  row-gap: 16px;
  :deep(.label) {
    font-weight: 300;
    font-size: 12px;
    color: $--color-dark;
    margin-bottom: 4px;
  }
  :deep(.reset_bt) {
    width: 60px;
    align-self: flex-end;
  }
}

.filter_bt {
  padding: 6px 15px;
  border-radius: 8px;
}
.icon_button {
  display: flex;
  align-items: center;
  column-gap: 4px;
  color: $--color-dark;
  font-size: 12px;
  font-weight: 500;
  line-height: 150%;
}

:deep(.filter_node) {
  // width: 100%;
  flex-grow: 1;
  flex-shrink: 0;
  flex-wrap: nowrap !important;
  .filter_item.filter_item_search {
    min-width: 250px;
  }
  .filter_input {
    .el-input__wrapper {
      border-radius: 8px 0px 0px 8px;
    }
    // Element Plus v2兼容性
    :deep(.el-input__wrapper) {
      border-radius: 8px 0px 0px 8px;
    }
    .el-input-group__append {
      background-color: $--color-primary-plain;
      color: $--color-primary;
      font-size: 12px;
      font-weight: 500;
      border-radius: 0px 8px 8px 0px;
      &:hover {
        background-color: #eceffb;
      }
      // padding: 0px 10px;
      .append_node {
        display: inline-flex;
        align-items: center;
        .sv-body {
          width: 16px;
          height: 16px;
          margin-right: 7px;
        }
      }
      .search_bt {
        display: flex;
        align-items: center;
        padding: 8px 10px 7px 10px;
      }
    }
  }
  .sv-body {
    width: 16px;
    height: 16px;
  }
}
</style>

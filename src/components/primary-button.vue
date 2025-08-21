<template>
  <el-tooltip
    :disabled="!toolTipContent.length || toolTipDisabled"
    :content="toolTipContent"
    effect="dark"
    placement="top-start"
  >
    <el-button
      type="text"
      class="default_btn"
      :class="selfClass"
      :disabled="disabled"
      v-bind="$attrs"
    >
      <svg-icon
        v-if="svgName && svgPosition === 'left'"
        class="icon_button"
        :icon-class="svgName"
      />
      <span>{{ content }}</span>
      <svg-icon
        v-if="svgName && svgPosition === 'right'"
        class="icon_button"
        :icon-class="svgName"
      />
      <slot></slot>
    </el-button>
  </el-tooltip>
  <!-- eg:
    按钮默认透明
    <primary-button
    :type="'primary'" // 按钮的颜色
    plain // 是否为线性按钮
    :size="'mini'" // 按钮大小
    :content="'search'" // 按钮文字
    :svg-name="'vm-add'" // svg名称
    :svg-position="'right'" // svg位置
    @click=""
  />
  -->
</template>

<script>
export default {
  name: 'PrimaryButton',
  inheritAttrs: false,
  props: {
    svgName: { // svg的名称
      type: String,
      default: ''
    },
    svgPosition: { // svg的摆放点，默认left
      type: String,
      default: 'left'
    },
    type: { // 当前展示的type(info、primary、success)
      type: String,
      default: ''
    },
    size: { // 当前的表格大小(middle默认、mini)
      type: String,
      default: 'middle'
    },
    plain: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    content: {
      type: String,
      default() {
        return this.$t('search');
      }
    },
    toolTipContent: {
      type: String,
      default: ''
    },
    toolTipDisabled: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    selfClass() {
      const result = [];
      if (this.plain) {
        if (this.type === 'primary') {
          result.push('btn_plain_primary');
        }
      } else {
        if (this.type === 'primary') {
          result.push('btn_primary');
        } else if (this.type === 'info') {
          result.push('btn_info');
        } else if (this.type === 'success') {
          result.push('btn_success');
        }
      }

      if (this.size === 'mini') {
        result.push('mini_size');
      } else {
        result.push('middle_size');
      }

      return result.join(' ');
    }
  }
};
</script>

<style scoped lang="scss">
.default_btn {
  background-color: transparent;
  letter-spacing: 0%;
  text-align: center;
  color: $--color-dark;
  border: 1px solid transparent;
  border-radius: 8px;
  box-sizing: content-box;
  :deep(> span) {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    font-family: Montserrat;
    font-weight: 500;
  }

  &.mini_size {
    padding: 1.5px 12px;
    font-size: 12px;
    line-height: 18px;
    :deep(> span) {
      .icon_button {
        width: 15px;
        height: 15px;
      }
    }
  }
  &.middle_size {
    padding: 4px 16px;
    font-size: 14px;
    line-height: 21px;
    :deep(> span) {
      .icon_button {
        width: 18px;
        height: 18px;
      }
    }
  }
  &.btn_plain_primary {
    background-color: $--color-primary-plain;
    border-color: $--color-primary;
    color: $--color-primary;
  }
  &.btn_primary {
    background-color: $--color-primary;
    border-color: $--color-primary;
    color: $--color-white;
  }
  &.btn_info {
    background-color: $--color-white;
    border-color: $--color-border-level2;
    color: $--color-dark;
  }
  &.btn_success {
    background-color: $--color-save;
    border-color: $--color-save;
    color: $--color-white;
  }
  &.is-disabled {
    opacity: 0.4;
  }
}
</style>

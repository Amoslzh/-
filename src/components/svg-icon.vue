<template>
  <span
    v-loading="loading"
    element-loading-background="rgba(0, 0, 0, 0)"
    element-loading-spinner="el-icon-loading"
    :class="[
      'sv-body',
      disabled ? 'sv-body-disabled' : '',
      loading ? 'sv-body-loading' : '',
      size ? 'sv-size-' + size : '',
      !pointer && 'no-point',
    ]"
    @click="handleClick"
  >
    <el-tooltip
      v-if="tip"
      :content="tip"
      :placement="tipPlacement"
      effect="light"
    >
      <svg
        :class="pointer ? 'svg-icon' : 'svg-icon no-point'"
        aria-hidden="true"
        style="outline-style: none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <use
          :xlink:href="iconName"
          xmlns:xlink="http://www.w3.org/1999/xlink"
        />
      </svg>
    </el-tooltip>
    <svg
      v-else
      :class="pointer ? 'svg-icon' : 'svg-icon no-point'"
      aria-hidden="true"
      style="outline-style: none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <use :xlink:href="iconName" xmlns:xlink="http://www.w3.org/1999/xlink" />
    </svg>
  </span>
</template>

<script>
/**
 * @description svg资源请放到src/icons/svg目录
 * @example <svg-icon icon-class="black_trash" @click="handleClick" />
 * @param iconClass svg的文件名
 * @param disabled 是否禁用
 * @param loading 是否在加載中
 * @param size small 小图标
 * @param tip hover提示文字
 * @method click 点击事件
 */
export default {
  name: 'SvgIcon',
  props: {
    tip: {
      type: String,
      default: '',
    },
    iconClass: {
      type: String,
      required: true,
    },
    disabled: Boolean,
    loading: {
      type: Boolean,
      default: false,
    },
    size: {
      type: String,
      default: 'normal',
    },
    pointer: {
      type: Boolean,
      default: true,
    },
    tipPlacement: {
      type: String,
      default: 'top',
    },
  },
  computed: {
    // 引入的图标名称
    iconName() {
      return `#icon-${this.iconClass}`;
    },
    notClickable() {
      return this.loading || this.disabled;
    },
  },
  methods: {
    handleClick(evt) {
      !this.notClickable && this.$emit('click', evt);
    },
  },
};
</script>

<style lang="scss" scoped>
.sv-body {
  display: flex;
  cursor: pointer;
  width: 1.8em;
  height: 1.8em;
  &:focus {
    border: none;
    outline: unset;
  }
  &.no-point {
    cursor: default;
  }
  .svg-icon {
    width: 100%;
    height: 100%;
    vertical-align: -0.5em;
    fill: currentColor;
    overflow: hidden;
  }
  .svg-icon:hover {
    fill: $--color-add-hover;
    &.no-point {
      fill: currentColor;
    }
  }
  ::v-deep .el-loading-spinner {
    margin-top: -10px;
  }
  &.sv-body-disabled,
  &.sv-body-loading {
    cursor: not-allowed;
    .svg-icon {
      &:hover {
        fill: currentColor;
      }
    }
  }
  &.sv-body-disabled {
    opacity: 0.5;
  }
  &.sv-size-small {
    width: 20px;
    height: 20px;
  }
  &.sv-size-large {
    width: 3em;
    height: 3em;
  }
}
</style>

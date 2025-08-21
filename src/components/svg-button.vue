<template>
  <el-tooltip
    :disabled="!toolTipContent.length || toolTipDisabled"
    :content="toolTipContent"
    effect="dark"
    placement="top-start"
  >
    <el-button
      class="svg_btn"
      :class="selfClass"
      :disabled="disabled"
      v-bind="$attrs"
    >
      <svg-icon
        v-if="svgName"
        class="icon_button"
        :icon-class="svgName"
      />
    </el-button>
  </el-tooltip>
  <!-- eg:
  <svg-button
    :svg-name="'vm-refresh'"
    :svg-bg="'primary'"
    disabled
    @click=""
  />
  -->
</template>

<script>
export default {
  name: 'SvgButton',
  inheritAttrs: false,
  props: {
    svgBg: { // svg的背景色，primary默认、danger
      type: String,
      default: 'primary'
    },
    svgName: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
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
      if (this.disabled) {
        result.push('disabled_btn');
      }
      if (this.svgBg) {
        result.push(`bg_btn bg_${this.svgBg}_btn`);
      }
      return result.join(' ');
    }
  }
};
</script>

<style lang="scss" scoped>
.svg_btn {
  width: 24px;
  height: 24px;
  border: none;
  &.disabled_btn {
    border: none;
    .sv-body {
      cursor: not-allowed;
    }
  }
  &.bg_btn {
    width: 40px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    &.bg_primary_btn {
      background-color: $--color-primary-plain;
      color: $--color-primary;
      &.disabled_btn {
        background-color: rgba(241, 245, 255, 0.4);
        color: rgba(55, 73, 128, 0.4);
      }
    }
    &.bg_danger_btn {
      background-color: $--color-red-plain;
      color: $--color-red;
      &.disabled_btn {
        background-color: rgba(252, 237, 240, 0.4);
        color: rgba(239, 84, 112, 0.4);
      }
    }
    &.bg_normal_btn {
      background-color: #ffffff;
      color: $--color-red;
      &.disabled_btn {
        background-color: rgba(241, 245, 255, 0.4);
        color: rgba(55, 73, 128, 0.4);
      }
    }
  }
  .sv-body {
    width: 16px;
    height: 16px;
  }
}
</style>

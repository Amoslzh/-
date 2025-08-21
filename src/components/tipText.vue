<template>
  <el-tooltip :disabled="!isOverflow" :content="text" placement="top">
    <span ref="textSpan" class="ellipsis-text">
      {{ text }}
    </span>
  </el-tooltip>
</template>

<script>
export default {
  props: ["text"], // 接收文本内容
  data() {
    return {
      isOverflow: false, // 标记文本是否溢出
    };
  },
  methods: {
    checkOverflow() {
      if (this.$refs.textSpan) {
        const el = this.$refs.textSpan;
        this.isOverflow = el.scrollWidth > el.clientWidth;
      }
    },
    handleMouseEnter() {
      this.$nextTick(this.checkOverflow);
    },
  },
  watch: {
    text() {
      this.$nextTick(this.checkOverflow);
    },
  },
  mounted() {
    this.$nextTick(this.checkOverflow);
  },
};
</script>

<style lang="scss" scoped>
.ellipsis-text {
  display: inline-block;
  max-width: 100%; /* 根据父容器宽度自动适应 */
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis; /* 核心省略号样式 */

}
</style>

<template>
  <div class="breadcrumb">
    <div class="left_box">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item
          v-for="item in titleList"
          :key="item"
        >
          {{ item }}
        </el-breadcrumb-item>
      </el-breadcrumb>
      <div class="title_box">
        {{ titleList[titleList.length - 1] }}
      </div>
    </div>
    <div class="right_box">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Breadcrumb',
  data() {
    return {
      titleList: [],
    };
  },
  watch: {
    $route(route) {
      this.getBreadcrumb();
    }
  },
  created() {
    this.getBreadcrumb();
  },
  methods: {
    getBreadcrumb() {
      this.titleList = [];
      const routerList = this.$route.path.split('/').filter(item => item !== '');
      this.titleList = [this.$t('videoMart'), ...routerList.map(item => this.$t(item))];
    }
  }
};
</script>

<style scoped lang="scss">
.breadcrumb {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid $--color-primary-plain;
  background: $--color-white;
  .left_box {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .title_box {
    font-weight: 700;
    font-size: 22px;
    line-height: 33px;
    color: $--color-text-dark1;
  }
  :deep(.el-breadcrumb) {
    .el-breadcrumb {
      display: flex;
      align-items: center;
    }
    .el-breadcrumb__item:last-of-type {
      .el-breadcrumb__inner {
        font-weight: 700;
        font-size: 16px;
        line-height: 24px;
        color: $--color-primary;
      }
    }
    .el-breadcrumb__inner {
      font-size: 12px;
      line-height: 18px;
      color: $--color-text-dark2;
      white-space: nowrap;
    }
    .el-breadcrumb__separator {
      font-size: 13px;
      line-height: 19.5px;
      color: $--color-gray;
      margin: 1px 8px;
      font-weight: normal;
    }
  }
}
</style>


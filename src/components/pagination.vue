<template>
  <div class="pagination">
    <el-pagination
      :current-page="current"
      :page-size="pageSize"
      :layout="layout"
      :page-sizes="[15, 20, 30, 50, 70, 100]"
      :total="totalNum"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>

<script>
export default {
  name: 'Pagination',
  props: {
    current: {
      type: Number,
      required: true,
    },
    pageSize: {
      type: Number,
      default: 15,
    },
    totalNum: {
      type: Number,
      required: true,
    },
    layout: {
      type: String,
      default: 'total, sizes, prev, pager, next, jumper',
    },
  },
  methods: {
    handleCurrentChange(current) {
      this.$emit('current-change', current);
    },
    handleSizeChange(size) {
      this.$emit('size-change', size);
    },
  },
};
</script>

<style scoped lang="scss">
.pagination {
  background: transparent;
  display: flex;
  justify-content: center;
  margin: 16px 0;
  :deep(.el-pagination) {
    
    .el-pagination__sizes {
      .el-select{
        width: 100px;
      }
    }
    // .btn-prev {
    //   color: $--color-gray;
    // }
    .el-pager {
      .number {
        color: $--color-text-dark1;
        min-width: 24px;
        height: 24px;
        line-height: 24px;
        margin: 2px 6px;
        font-weight: 300;
        font-size: 13px;
      }
      .is-active {
        color: $--color-white;
        border-radius: 50%;
        background: $--color-primary;
        font-weight: 500;
      }
    }
    // .btn-next {
    //   color: $--color-text-dark2;
    // }
    .el-pagination__jump {
      .el-pagination__editor.el-input{
        border-radius: 8px;
        height: 24px;
        width: 28px;
        margin-left: 8px;
        .el-input__wrapper{
          width: 100%;
          border-radius: 8px;
        }
      }
      .el-input__inner {
        border-radius: 8px;
        height: 24px;
        width: 28px;
      }
    }
  }
}
</style>

<template>
  <div v-if="dialogVisible" class="select_operation_box_wrapper">
    <!-- <el-dialog
      :visible="dialogVisible"
      :modal="false"
      :close-on-click-modal="false"
      :modal-append-to-body="false"
      custom-class="select_operation_box"
      @close="closeMultipleOperation"
    > -->
    <div class="select_operation_box">
      <div class="left_box">
        <div class="description">
          {{ $t('select') }}
          <span>{{ selectedCount }}</span>
          {{ $t('items') }}
        </div>
        <div class="operation_btn_box">
          <slot></slot>
        </div>
      </div>
      <div class="right_box">
        <svg-icon icon-class="vm-close" @click="closeMultipleOperation" />
      </div>
    </div>
    <!-- </el-dialog> -->
  </div>
</template>

<script>
import svgIcon from './svg-icon.vue';
export default {
  name: 'MultipleSelectOperation',
  components: { svgIcon },
  props: {
    dialogVisible: {
      type: Boolean,
      default: false,
      required: true,
    },
    selectedCount: {
      type: Number,
      default: 0,
      required: true,
    },
    tableRef: {
      type: String,
      default: '',
    },
  },
  methods: {
    closeMultipleOperation() {
      this.$emit('close');
      if (this.tableRef && this.$parent.$refs[this.tableRef]) {
        this.$parent.$refs[this.tableRef].clearSelection();
      }
    },
  },
};
</script>

<style lang="scss">
.select_operation_box_wrapper {
  position: absolute;
  width: fit-content;
  height: 64px;
  bottom: 16px;
  left: 0;
  right: 0;
  margin: auto;
  z-index: 2000;
  pointer-events: none;
  .select_operation_box {
    margin: 0 !important;
    width: fit-content;
    border-radius: 12px;
    background: #121b35;
    box-shadow: 0px -4px 12px 0px #111a391f;
    pointer-events: auto;
    display: flex;
    align-items: center;
    padding: 16px;
    .left_box {
      display: flex;
      align-items: center;
      gap: 16px;
      padding-right: 16px;
      .description {
        font-weight: 300;
        font-size: 14px;
        color: $--color-white;
        span {
          font-weight: 700;
          font-size: 16px;
          color: #9a91f2;
        }
      }
      .operation_btn {
        padding: 7px 12px;
        height: 32px;
        border-radius: 8px;
        font-size: 12px;
        border-color: $--color-white;
        color: $--color-white;
        background: transparent;
      }
    }
    .right_box {
      padding-left: 16px;
      border-left: 1px solid $--color-white;
      .sv-body {
        width: 24px;
        height: 24px;
        cursor: pointer;
        color: #d9d9d9;
      }
    }
  }
}
</style>

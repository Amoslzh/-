<template>
  <el-dialog
    :visible="playVodDialogVisible"
    :close-on-click-modal="true"
    :close-on-press-escape="false"
    :append-to-body="true"
    :show-close="false"
    class="play_vod_dialog"
    @close="$emit('closePlayingDialog')"
  >
    <video-previewer
      v-if="playVodDialogVisible"
      :info="info"
      :resolutions="resolutions"
      :playingVodTitle="playingVodTitle"
      :showResolutionMenu="showResolutionMenu"
      :showcloseIcon="true"
      :onClose="closeDialog"
      :autoplay="true"
    />
  </el-dialog>
</template>

<script>
import Vue from 'vue';
import videoPreviewer from './preview.vue';

export default Vue.extend({
  name: 'VodPlayerDialog',
  components: { videoPreviewer },
  props: {
    playVodDialogVisible: {
      type: Boolean,
      default: false,
    },
    playingVodTitle: {
      type: String,
      default: '',
    },
    info: {
      type: Object,
      default: () => null,
    },
    resolutions: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  computed: {
    showResolutionMenu() {
      return this.resolutions?.length > 0;
    },
  },
  methods: {
    closeDialog() {
      this.$emit('closePlayingDialog');
    },
  },
});
</script>
<style scoped lang="scss">
.play_vod_dialog {
  ::v-deep .el-dialog {
    margin: 0 auto !important;
    width: 65vw;
    height: 50vh;
    top: 50%;
    transform: translateY(-50%);
    .el-dialog__header {
      display: none;
    }
    .el-dialog__body {
      height: 100%;
      padding: 0;
      position: relative;
    }
    @media screen and (min-width: 1400px) {
      width: 55vw;
      .el-dialog__body .vod_player {
        width: 55vw;
      }
    }
  }
}
</style>

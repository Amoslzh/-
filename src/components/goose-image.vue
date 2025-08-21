<template>
  <div class="goose_image" v-loading="loading">
    <img :src="url" v-show="!loading" />
  </div>
</template>

<script lang="ts">
import Vue from 'vue';
import { getDataEncryptor, requireLogin } from '@/utils/base';

export default Vue.extend({
  props: {
    label: String,
    src: String,
  },
  data() {
    return {
      url: undefined as string | undefined,
      loading: false,
    };
  },
  created() {
    this.decryptImage(this.label, this.src).then(url => {
      this.url = url;
    });
  },
  methods: {
    async decryptImage(label: string, src: string): Promise<string> {
      try {
        if (!label || !src) {
          return src;
        }
        this.loading = true;
        const dataEncryptor = getDataEncryptor();
        if (dataEncryptor) {
          let decryptResult = await dataEncryptor.decryptUrl(label, src);
          decryptResult = await decryptResult.mapAsync(
            async (enum2: {
              mapAllAsync: (
                arg0: (url: any) => Promise<any>,
                arg1: (blob: any) => Promise<string>,
              ) => any;
            }) => {
              return enum2.mapAllAsync(
                async url => {
                  return url;
                },
                async blob => {
                  return URL.createObjectURL(blob);
                },
              );
            },
          );
          decryptResult = await decryptResult.mapErrAsync(async (apiError: { errCode: number }) => {
            if (apiError.errCode === 10200002 || apiError.errCode === 10200003) {
              await requireLogin();
            }
            return apiError;
          });
          return decryptResult.toPromise();
        } else {
          return src;
        }
      } catch (error) {
      } finally {
        this.loading = false;
      }
    },
  },
  watch: {
    label(newVal, oldVal) {
      this.decryptImage(newVal, this.src).then(url => {
        this.url = url;
      });
    },
    src(newVal, oldVal) {
      this.decryptImage(this.label, newVal).then(url => {
        this.url = url;
      });
    },
  },
});
</script>

<style lang="scss" scoped>
.goose_image {
  img {
    width: 100%;
    height: 100%;
    object-fit: inherit;
  }
}
</style>

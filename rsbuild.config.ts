import { defineConfig } from '@rsbuild/core';
import { pluginVue } from '@rsbuild/plugin-vue';
import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginSvgSpriteLoader } from 'rsbuild-svg-sprite-loader';
import path from 'path';

export default defineConfig({
  html: {
    template: './index.html',
  },
  source: {
    entry: {
      index: './src/main.ts',
    },
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [
    pluginVue(),
    pluginSass({
      sassLoaderOptions: {
        additionalData: `@import "@/styles/variables.scss";`,
      },
    }),
    pluginSvgSpriteLoader({
      path: path.join(__dirname, 'src/icons'),
      symbolId: 'icon-[name]',
    }),
  ],
  server: {
    port: 9528,
  },
  dev: {
    hmr: true,
    client: {
      host: 'localhost',
      protocol: 'ws',
      port: 9877,
    },
  },
});

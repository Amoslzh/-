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
        additionalData: (content: string | Buffer, loaderContext: any) => {
          // 不对包含@forward的文件注入变量
          if (loaderContext.resourcePath.includes('elementvar.scss')) {
            return content.toString();
          }
          return `@import "@/styles/variables.scss";\n${content.toString()}`;
        },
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

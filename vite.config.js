import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// 配置@别名
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  // ↓解析配置
  resolve: {
    // ↓路径别名
    alias: {
      "@": resolve(__dirname, "./src")
    }
  },
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
  outputDir: 'dist',
  indexPath: 'index.html',
  listOnSave: false,
  transplieDependencies: true,
  base: './',
  server: {
    port: '8081',
    host: '0.0.0.0',
    assetsPublicPath: './'
  },
  // build: {
  //   rollupOptions: {
  //     output: {
  //       manualChunks: {
  //         'vendor': ['vue', 'vue-router', 'pinia', 'element-plus', 'axios']
  //       }
  //     }
  //   },
  //   chunkSizeWarningLimit: 1000
  // }
})
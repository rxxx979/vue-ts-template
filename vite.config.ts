import ui from "@nuxt/ui/vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    vue(),
    // 全局 UI 主题覆盖：页面标题和卡片在暗色下使用 elevated 表面
    ui({
      components: false,
      autoImport: false,
      icon: { clientBundle: { scan: true } },
      ui: {
        pageHeader: {
          slots: {
            root: "relative border-0 py-0",
            title: "text-2xl font-semibold text-highlighted sm:text-2xl",
            description: "text-sm text-pretty text-muted",
          },
        },
        card: {
          slots: {
            root: "dark:bg-elevated",
          },
        },
        pageCard: {
          slots: {
            root: "dark:bg-elevated",
          },
        },
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // 固定跨路由共享的底层依赖；@nuxt/ui 组件保留按路由自动拆包，避免首屏提前加载未用组件
        codeSplitting: {
          groups: [
            { name: "vendor-vue", test: /node_modules\/(?:vue|@vue|vue-router|pinia|pinia-plugin-persistedstate)\// },
            { name: "vendor-tanstack", test: /node_modules\/@tanstack\// },
            { name: "vendor-reka", test: /node_modules\/reka-ui\// },
            { name: "vendor-icons", test: /node_modules\/@iconify\// },
            { name: "vendor-data", test: /node_modules\/(?:zod|@vueuse)\// },
          ],
        },
      },
    },
  },
});

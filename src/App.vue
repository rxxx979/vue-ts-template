<script setup lang="ts">
import UApp from "@nuxt/ui/components/App.vue";
import { watchEffect } from "vue";
import { RouterView } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import RootError from "@/components/layout/RootError.vue";
import { useColorMode } from "@/composables/use-color-mode";
import { applyAppearance } from "@/lib/appearance/tokens";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";

const app = useAppStore();
const appearance = useAppearanceStore();
const colorMode = useColorMode();

// 应用名以 store 为准，修改后同步到浏览器标题
watchEffect(() => {
  document.title = app.appName;
});

// 外观 store 变化时把 Token 与自定义品牌色写到根元素
watchEffect(() => {
  applyAppearance(document.documentElement, appearance.snapshot());
});

// 浏览器地址栏/状态栏颜色跟随实际明暗模式
watchEffect(() => {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta !== null) meta.content = colorMode.mode.value === "dark" ? "#111113" : "#ffffff";
});
</script>

<template>
  <UApp>
    <ErrorBoundary>
      <RouterView />
      <template #fallback>
        <RootError />
      </template>
    </ErrorBoundary>
  </UApp>
</template>

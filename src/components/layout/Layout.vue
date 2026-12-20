<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { computed } from "vue";

import AppearancePanel from "@/components/appearance/AppearancePanel.vue";
import { useShellCommand } from "@/composables/use-shell-command";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

import Aside from "./Aside.vue";
import CommandPalette from "./CommandPalette.vue";
import Footer from "./Footer.vue";
import Header from "./Header.vue";
import Main from "./Main.vue";
import TabsBar from "./TabsBar.vue";

const layout = useLayoutStore();
const appearance = useAppearanceStore();
const app = useAppStore();
const { commandOpen, openCommand, toggleCommand } = useShellCommand();

/**
 * 壳层尺寸变量
 */
const shellStyle = computed<Record<string, string>>(() => ({
  "--ui-header-height": layout.headerHeight === "compact" ? "3.5rem" : "4rem",
  "--app-floating-gap": `${layout.floatingGap}rem`,
}));

/**
 * 顶栏与标签栏组成的玻璃栈
 */
const chromeClass = computed<string>(() => {
  if (layout.shellLayout === "floating") {
    return layout.headerStyle === "glass"
      ? "glass-header glass-chrome chrome-floating z-20 flex shrink-0 flex-col overflow-hidden"
      : "chrome-floating chrome-solid-card z-20 flex shrink-0 flex-col overflow-hidden";
  }
  return layout.headerStyle === "glass"
    ? "glass-header glass-chrome z-20 flex shrink-0 flex-col overflow-hidden"
    : "z-20 flex shrink-0 flex-col";
});

// 全局快捷键：⌥⌘T 外观与布局、⌘K 命令面板、⌘B 切换侧栏
useEventListener(globalThis, "keydown", (event: KeyboardEvent) => {
  if (!(event.metaKey || event.ctrlKey)) return;
  const key = event.key.toLowerCase();
  if (event.altKey && key === "t") {
    event.preventDefault();
    appearance.setPanelOpen(true);
    return;
  }
  if (key === "k") {
    event.preventDefault();
    toggleCommand();
  }
  if (key === "b") {
    event.preventDefault();
    layout.setOpen(!layout.open);
  }
});
</script>

<template>
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:bg-default focus:text-highlighted focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:text-sm focus:shadow-md"
  >
    跳到主要内容
  </a>
  <div
    class="flex h-svh min-h-0 overflow-hidden"
    :class="layout.side === 'right' ? 'flex-row-reverse' : ''"
    :style="shellStyle"
    :data-shell="layout.shellLayout"
    :data-shell-footer="app.showFooter ? 'true' : undefined"
  >
    <Aside @open-command="openCommand" />
    <div
      class="flex min-w-0 flex-1 flex-col overflow-hidden"
      :class="[
        layout.headerStyle === 'glass' || layout.shellLayout === 'floating' ? '' : 'bg-default',
        layout.shellLayout === 'floating'
          ? layout.side === 'right'
            ? 'shell-frame shell-frame-right'
            : 'shell-frame shell-frame-left'
          : '',
      ]"
    >
      <Main>
        <template #header>
          <div :class="[chromeClass, layout.stickyHeader ? 'sticky top-0' : '']">
            <Header @open-command="openCommand" />
            <TabsBar v-if="app.showTabs" />
          </div>
        </template>
      </Main>
      <div v-if="app.showFooter" class="shell-footer shrink-0">
        <Footer />
      </div>
    </div>
  </div>
  <CommandPalette v-model:open="commandOpen" />
  <AppearancePanel />
</template>

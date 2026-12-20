<script setup lang="ts">
import UKbd from "@nuxt/ui/components/Kbd.vue";
import { computed } from "vue";

import { useShellCommand } from "@/composables/use-shell-command";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

/**
 * 起始页的快捷操作
 */
interface Shortcut {
  readonly label: string;
  readonly keys: readonly string[];
  readonly run: () => void;
}

const app = useAppStore();
const appearance = useAppearanceStore();
const layout = useLayoutStore();
const { openCommand } = useShellCommand();

// 只用于展示对应平台的修饰键符号，实际快捷键由 Layout 统一监听
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const metaKey = isMac ? "⌘" : "Ctrl";
const altKey = isMac ? "⌥" : "Alt";

/**
 * 快捷操作列表；与全局快捷键保持一致
 */
const shortcuts = computed<Shortcut[]>(() => [
  {
    label: "外观与布局",
    keys: [altKey, metaKey, "T"],
    run: (): void => {
      appearance.setPanelOpen(true);
    },
  },
  {
    label: "命令面板",
    keys: [metaKey, "K"],
    run: openCommand,
  },
  {
    label: "切换侧边栏",
    keys: [metaKey, "B"],
    run: (): void => {
      layout.setOpen(!layout.open);
    },
  },
]);
</script>

<template>
  <div class="flex min-h-0 flex-1 items-center py-8">
    <div class="mx-auto w-full max-w-md">
      <h1 class="text-highlighted text-2xl font-semibold">{{ app.appName }}</h1>
      <div class="divide-default border-default mt-8 divide-y border-y">
        <button
          v-for="shortcut in shortcuts"
          :key="shortcut.label"
          type="button"
          class="group text-default hover:text-highlighted flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          @click="shortcut.run()"
        >
          <span>{{ shortcut.label }}</span>
          <span class="flex shrink-0 items-center gap-1">
            <UKbd v-for="key in shortcut.keys" :key="key" variant="subtle">{{ key }}</UKbd>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

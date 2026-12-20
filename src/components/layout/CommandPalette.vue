<script setup lang="ts">
import UCommandPalette from "@nuxt/ui/components/CommandPalette.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import { computed } from "vue";
import { useRouter } from "vue-router";

import { useColorMode } from "@/composables/use-color-mode";
import { navigation } from "@/router/navigation";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

const { open = false } = defineProps<{
  /**
   * 面板是否打开
   */
  open?: boolean;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const router = useRouter();
const layout = useLayoutStore();
const appearance = useAppearanceStore();
const colorMode = useColorMode();

/**
 * 关闭面板
 */
const close = (): void => {
  emit("update:open", false);
};

/**
 * 命令分组：页面跳转、外观模式与布局操作
 */
const groups = computed(() => [
  {
    id: "pages",
    label: "页面",
    items: navigation.map((entry) => ({
      label: entry.title,
      icon: entry.icon,
      onSelect: (): void => {
        close();
        void router.push(entry.path);
      },
    })),
  },
  {
    id: "appearance",
    label: "外观",
    items: [
      {
        label: "浅色",
        icon: "i-lucide-sun",
        onSelect: (): void => {
          colorMode.setPreference("light");
          close();
        },
      },
      {
        label: "深色",
        icon: "i-lucide-moon",
        onSelect: (): void => {
          colorMode.setPreference("dark");
          close();
        },
      },
      {
        label: "跟随系统",
        icon: "i-lucide-monitor",
        onSelect: (): void => {
          colorMode.setPreference("system");
          close();
        },
      },
      {
        label: "外观与布局…",
        icon: "i-lucide-sliders-horizontal",
        onSelect: (): void => {
          close();
          appearance.setPanelOpen(true);
        },
      },
    ],
  },
  {
    id: "layout",
    label: "布局",
    items: [
      {
        label: layout.open ? "收起侧边栏" : "展开侧边栏",
        icon: "i-lucide-panel-left",
        kbds: ["meta", "b"],
        onSelect: (): void => {
          layout.setOpen(!layout.open);
          close();
        },
      },
    ],
  },
]);
</script>

<template>
  <UModal
    :open="open"
    title="命令面板"
    description="搜索页面、切换主题或执行操作"
    :ui="{ content: 'overflow-hidden p-0 sm:max-w-xl' }"
    @update:open="emit('update:open', $event)"
  >
    <template #content>
      <UCommandPalette :groups="groups" placeholder="搜索页面、主题或操作…" :close="false" class="max-h-96" />
    </template>
  </UModal>
</template>

<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import USlideover from "@nuxt/ui/components/Slideover.vue";
import UTabs from "@nuxt/ui/components/Tabs.vue";
import { computed, ref } from "vue";

import AppearanceTab from "@/components/appearance/AppearanceTab.vue";
import LayoutTab from "@/components/appearance/LayoutTab.vue";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

const appearance = useAppearanceStore();
const app = useAppStore();
const layout = useLayoutStore();

/**
 * 抽屉开关由 appearance store 统一管理，便于快捷键和命令面板打开
 */
const open = computed<boolean>({
  get: () => appearance.panelOpen,
  set: (value) => {
    appearance.setPanelOpen(value);
  },
});

const activeTab = ref<string | number>("appearance");

/**
 * 外观抽屉的页签
 */
const TABS: Array<{ label: string; value: string }> = [
  { label: "外观", value: "appearance" },
  { label: "布局", value: "layout" },
];
</script>

<template>
  <USlideover v-model:open="open" title="外观与布局" :ui="{ content: 'sm:max-w-md', body: 'flex-1 overflow-y-auto' }">
    <template #body>
      <UTabs v-model="activeTab" :items="TABS" :content="false" class="mb-6 w-full" />
      <AppearanceTab v-if="activeTab === 'appearance'" />
      <LayoutTab v-else />
    </template>
    <template #footer>
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认外观" @click="appearance.reset()" />
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认布局" @click="layout.resetLayout()" />
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认应用" @click="app.resetApp()" />
      </div>
    </template>
  </USlideover>
</template>

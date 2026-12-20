<script setup lang="ts">
import UPage from "@nuxt/ui/components/Page.vue";
import UPageBody from "@nuxt/ui/components/PageBody.vue";
import UPageCard from "@nuxt/ui/components/PageCard.vue";
import UPageGrid from "@nuxt/ui/components/PageGrid.vue";
import UPageHeader from "@nuxt/ui/components/PageHeader.vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 组件示例入口；顺序与侧边栏分组一致
 */
const entries = [
  {
    to: "/components/buttons",
    icon: "i-lucide-mouse-pointer-click",
    label: "按钮",
  },
  {
    to: "/components/forms",
    icon: "i-lucide-form-input",
    label: "表单",
  },
];
</script>

<template>
  <UPage>
    <UPageHeader v-if="app.showPageHeader" title="组件" />
    <UPageBody>
      <UPageGrid class="lg:grid-cols-2">
        <UPageCard
          v-for="entry in entries"
          :key="entry.to"
          :icon="entry.icon"
          :title="entry.label"
          :to="entry.to"
          orientation="horizontal"
        />
      </UPageGrid>
    </UPageBody>
  </UPage>
</template>

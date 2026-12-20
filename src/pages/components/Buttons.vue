<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UCard from "@nuxt/ui/components/Card.vue";
import UPage from "@nuxt/ui/components/Page.vue";
import UPageBody from "@nuxt/ui/components/PageBody.vue";
import UPageGrid from "@nuxt/ui/components/PageGrid.vue";
import UPageHeader from "@nuxt/ui/components/PageHeader.vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 按钮变体演示选项
 */
const VARIANTS = [
  { value: "solid", label: "实心" },
  { value: "outline", label: "描边" },
  { value: "soft", label: "浅底" },
  { value: "subtle", label: "柔和" },
  { value: "ghost", label: "幽灵" },
  { value: "link", label: "链接" },
] as const;

/**
 * 按钮尺寸演示选项
 */
const SIZES = ["xs", "sm", "md", "lg"] as const;
</script>

<template>
  <UPage>
    <UPageHeader v-if="app.showPageHeader" title="按钮" />

    <UPageBody>
      <UPageGrid>
        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">变体</h2>
          </template>
          <div class="flex flex-wrap gap-2">
            <UButton v-for="variant in VARIANTS" :key="variant.value" :label="variant.label" :variant="variant.value" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">尺寸</h2>
          </template>
          <div class="flex flex-wrap items-center gap-2">
            <UButton v-for="size in SIZES" :key="size" :label="size.toUpperCase()" :size="size" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">图标与状态</h2>
          </template>
          <div class="flex flex-wrap items-center gap-2">
            <UButton icon="i-lucide-plus" label="新建" />
            <UButton icon="i-lucide-download" label="下载" color="neutral" variant="outline" />
            <UButton label="禁用" disabled />
            <UButton label="加载中" loading />
            <UButton icon="i-lucide-search" color="neutral" variant="outline" square aria-label="搜索" />
          </div>
        </UCard>
      </UPageGrid>
    </UPageBody>
  </UPage>
</template>

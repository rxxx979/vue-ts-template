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
 * 图标按钮的常用图标
 */
const ICONS = [
  { icon: "i-lucide-circle-plus", label: "新建" },
  { icon: "i-lucide-download", label: "下载" },
  { icon: "i-lucide-search", label: "搜索" },
  { icon: "i-lucide-settings", label: "设置" },
  { icon: "i-lucide-heart", label: "收藏" },
  { icon: "i-lucide-share-2", label: "分享" },
  { icon: "i-lucide-pencil", label: "编辑" },
  { icon: "i-lucide-ellipsis", label: "更多" },
] as const;

/**
 * 图标按钮变体演示选项
 */
const VARIANTS = ["solid", "outline", "soft", "ghost"] as const;
</script>

<template>
  <UPage>
    <UPageHeader v-if="app.showPageHeader" title="图标按钮" />

    <UPageBody>
      <UPageGrid class="lg:grid-cols-2">
        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">常用图标</h2>
          </template>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="item in ICONS"
              :key="item.label"
              :icon="item.icon"
              :aria-label="item.label"
              color="neutral"
              variant="outline"
              square
            />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">变体</h2>
          </template>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="variant in VARIANTS"
              :key="variant"
              :variant="variant"
              icon="i-lucide-plus"
              aria-label="新建"
              square
            />
          </div>
        </UCard>
      </UPageGrid>
    </UPageBody>
  </UPage>
</template>

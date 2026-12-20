<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
</script>

<template>
  <!-- 路由组件异步加载期间的占位内容 -->
  <div class="text-muted flex min-h-64 flex-1 items-center justify-center gap-2 text-sm">
    <UIcon name="i-lucide-loader-circle" class="size-4 animate-spin" />
    加载页面…
  </div>
</template>

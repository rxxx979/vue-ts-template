<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UKbd from "@nuxt/ui/components/Kbd.vue";
</script>

<template>
  <!-- 未匹配路由时的兜底页；保留命令面板快捷键提示 -->
  <div class="flex min-h-full flex-1 flex-col items-center justify-center px-6 py-24 text-center">
    <p class="text-muted text-sm font-medium tabular-nums">404</p>
    <h1 class="text-highlighted mt-2 text-2xl font-semibold">页面不存在</h1>
    <p class="text-muted mt-2 max-w-md text-sm leading-relaxed">这个页面可能已经被移动，或者链接写错了。</p>
    <UButton class="mt-6" to="/" icon="i-lucide-house" label="回到首页" />
    <div class="text-muted mt-6 flex items-center gap-2 text-xs">
      <UIcon name="i-lucide-search" class="size-3.5" />
      按
      <UKbd>⌘</UKbd>
      <UKbd>K</UKbd>
      搜索页面或操作
    </div>
  </div>
</template>

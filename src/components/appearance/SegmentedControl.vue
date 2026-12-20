<script setup lang="ts" generic="T extends string">
import UButton from "@nuxt/ui/components/Button.vue";

import type { AppearanceOption } from "@/lib/appearance/options";

const {
  modelValue,
  options,
  size = "sm",
} = defineProps<{
  /**
   * 当前选中的值
   */
  modelValue: T;
  /**
   * 可选项
   */
  options: ReadonlyArray<AppearanceOption<T>>;
  /**
   * 按钮尺寸
   */
  size?: "xs" | "sm";
}>();

const emit = defineEmits<{
  "update:modelValue": [value: T];
}>();
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <UButton
      v-for="option in options"
      :key="option.value"
      :size="size"
      :aria-pressed="modelValue === option.value"
      :color="modelValue === option.value ? 'primary' : 'neutral'"
      :variant="modelValue === option.value ? 'solid' : 'outline'"
      @click="emit('update:modelValue', option.value)"
    >
      <span
        v-if="option.swatch"
        class="ring-default me-1 inline-block size-2.5 rounded-full ring-1"
        :style="{ backgroundColor: option.swatch }"
      />
      {{ option.label }}
    </UButton>
  </div>
</template>

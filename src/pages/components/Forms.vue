<script setup lang="ts">
import UCard from "@nuxt/ui/components/Card.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UPage from "@nuxt/ui/components/Page.vue";
import UPageBody from "@nuxt/ui/components/PageBody.vue";
import UPageGrid from "@nuxt/ui/components/PageGrid.vue";
import UPageHeader from "@nuxt/ui/components/PageHeader.vue";
import USelect from "@nuxt/ui/components/Select.vue";
import USlider from "@nuxt/ui/components/Slider.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import { ref } from "vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 环境选择项
 */
const ENVIRONMENTS = [
  { label: "开发环境", value: "development" },
  { label: "预览环境", value: "preview" },
  { label: "生产环境", value: "production" },
];

// 示例表单状态：仅用于展示 Nuxt UI 输入控件
const name = ref("Nuxt UI Admin");
const environment = ref("development");
const threshold = ref(60);
const enabled = ref(true);

/**
 * 统一处理 Select 回调的字符串或数字值
 *
 * @param value - 选择回调值
 */
const onEnvironmentChange = (value: string | number): void => {
  environment.value = String(value);
};

/**
 * 取滑块回调的单个数值
 *
 * @param value - 滑块回调值
 */
const onThresholdChange = (value: number | number[] | undefined): void => {
  const next = Array.isArray(value) ? value[0] : value;
  if (next !== undefined) threshold.value = next;
};
</script>

<template>
  <UPage>
    <UPageHeader v-if="app.showPageHeader" title="表单" />

    <UPageBody>
      <UPageGrid class="items-start lg:grid-cols-2">
        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">输入控件</h2>
          </template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="text-muted mb-1.5 block text-xs" for="forms-name">名称</label>
              <UInput id="forms-name" v-model="name" class="w-full" autocomplete="off" />
            </div>
            <div>
              <label class="text-muted mb-1.5 block text-xs" for="forms-environment">环境</label>
              <USelect
                id="forms-environment"
                class="w-full"
                :model-value="environment"
                :items="ENVIRONMENTS"
                @update:model-value="onEnvironmentChange"
              />
            </div>
          </div>
          <div class="mt-5">
            <div class="text-muted mb-1.5 flex items-center justify-between text-xs">
              <label for="forms-threshold">阈值</label>
              <span class="tabular-nums">{{ threshold }}%</span>
            </div>
            <USlider
              id="forms-threshold"
              :model-value="threshold"
              :min="0"
              :max="100"
              :step="1"
              aria-label="阈值"
              @update:model-value="onThresholdChange"
            />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-highlighted text-sm font-semibold">开关</h2>
          </template>
          <div class="flex items-center justify-between gap-4">
            <label class="text-sm" for="forms-enabled">启用通知</label>
            <USwitch id="forms-enabled" v-model="enabled" aria-label="启用通知" />
          </div>
        </UCard>
      </UPageGrid>
    </UPageBody>
  </UPage>
</template>

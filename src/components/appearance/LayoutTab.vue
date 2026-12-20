<script setup lang="ts">
import USwitch from "@nuxt/ui/components/Switch.vue";
import { computed } from "vue";

import SegmentedControl from "@/components/appearance/SegmentedControl.vue";
import TokenSlider from "@/components/appearance/TokenSlider.vue";
import {
  COLLAPSIBLE_OPTIONS,
  CONTENT_WIDTH_OPTIONS,
  HEADER_HEIGHT_OPTIONS,
  HEADER_STYLE_OPTIONS,
  LAYOUT_SCALE_OPTIONS,
  LAYOUT_SCALE_PRESETS,
  SHELL_LAYOUT_OPTIONS,
  SIDE_OPTIONS,
  MENU_DISPLAY_OPTIONS,
  STICKY_HEADER_OPTIONS,
  VARIANT_OPTIONS,
} from "@/lib/layout-options";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

import type { LayoutScale } from "@/lib/layout-options";

const app = useAppStore();
const appearance = useAppearanceStore();
const layout = useLayoutStore();

type ScaleSelection = LayoutScale | "custom";

/**
 * 把当前布局数值与预设匹配；任一受控字段被手动修改后显示为自定义
 */
const currentScale = computed<ScaleSelection>(() => {
  const preset = LAYOUT_SCALE_PRESETS.find(
    (item) =>
      item.width === layout.width
      && item.headerHeight === layout.headerHeight
      && item.contentPadding === layout.contentPadding
      && item.density === appearance.density,
  );
  return preset?.value ?? "custom";
});

/**
 * 应用界面大小预设
 *
 * @param value - 选中的预设
 */
const applyScale = (value: ScaleSelection): void => {
  if (value === "custom") return;
  const preset = LAYOUT_SCALE_PRESETS.find((item) => item.value === value);
  if (preset === undefined) return;
  layout.setWidth(preset.width);
  layout.setHeaderHeight(preset.headerHeight);
  layout.setContentPadding(preset.contentPadding);
  appearance.setDensity(preset.density);
};

// SegmentedControl 只接受字符串，因此把布尔值映射成固定/随内容滚动
const stickyHeaderValue = computed<"fixed" | "scroll">(() => (layout.stickyHeader ? "fixed" : "scroll"));

/**
 * 把顶栏滚动选项转换为 store 的布尔值
 *
 * @param value - Fixed 表示固定，scroll 表示随内容滚动
 */
const setStickyHeader = (value: "fixed" | "scroll"): void => {
  layout.setStickyHeader(value === "fixed");
};
</script>

<template>
  <div class="divide-default flex flex-col divide-y [&>*]:py-3.5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
    <section class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div class="flex items-center gap-2">
        <h3 class="text-highlighted text-sm font-semibold">界面大小</h3>
        <span v-if="currentScale === 'custom'" class="text-muted text-[11px]">自定义</span>
      </div>
      <SegmentedControl :model-value="currentScale" :options="LAYOUT_SCALE_OPTIONS" @update:model-value="applyScale" />
    </section>

    <section class="space-y-3">
      <h3 class="text-highlighted text-sm font-semibold">整体布局</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">方式</p>
        <SegmentedControl
          :model-value="layout.shellLayout"
          :options="SHELL_LAYOUT_OPTIONS"
          @update:model-value="layout.setShellLayout"
        />
      </div>
      <TokenSlider
        v-if="layout.shellLayout === 'floating'"
        label="卡片间距"
        :display="`${layout.floatingGap} rem`"
        :model-value="layout.floatingGap"
        :min="0.5"
        :max="2"
        :step="0.25"
        @update:model-value="layout.setFloatingGap"
      />
    </section>

    <section class="space-y-3">
      <h3 class="text-highlighted text-sm font-semibold">顶栏</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">样式</p>
        <SegmentedControl
          :model-value="layout.headerStyle"
          :options="HEADER_STYLE_OPTIONS"
          @update:model-value="layout.setHeaderStyle"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">高度</p>
        <SegmentedControl
          :model-value="layout.headerHeight"
          :options="HEADER_HEIGHT_OPTIONS"
          @update:model-value="layout.setHeaderHeight"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">滚动时</p>
        <SegmentedControl
          :model-value="stickyHeaderValue"
          :options="STICKY_HEADER_OPTIONS"
          @update:model-value="setStickyHeader"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-highlighted text-sm font-semibold">侧边栏</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">位置</p>
        <SegmentedControl :model-value="layout.side" :options="SIDE_OPTIONS" @update:model-value="layout.setSide" />
      </div>
      <div
        v-if="layout.shellLayout !== 'floating'"
        class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5"
      >
        <p class="text-muted shrink-0 text-xs">样式</p>
        <SegmentedControl
          :model-value="layout.variant"
          :options="VARIANT_OPTIONS"
          @update:model-value="layout.setVariant"
        />
      </div>
      <TokenSlider
        label="宽度"
        :display="`${layout.width} rem`"
        :model-value="layout.width"
        :min="14"
        :max="22"
        :step="0.25"
        @update:model-value="layout.setWidth"
      />
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">收起方式</p>
        <SegmentedControl
          :model-value="layout.collapsible"
          :options="COLLAPSIBLE_OPTIONS"
          @update:model-value="layout.setCollapsible"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">菜单显示</p>
        <SegmentedControl
          :model-value="layout.menuDisplay"
          :options="MENU_DISPLAY_OPTIONS"
          @update:model-value="layout.setMenuDisplay"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-highlighted text-sm font-semibold">内容区</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">宽度</p>
        <SegmentedControl
          :model-value="layout.contentWidth"
          :options="CONTENT_WIDTH_OPTIONS"
          @update:model-value="layout.setContentWidth"
        />
      </div>
      <TokenSlider
        label="留白"
        :display="`${layout.contentPadding}px`"
        :model-value="layout.contentPadding"
        :min="8"
        :max="32"
        :step="2"
        @update:model-value="layout.setContentPadding"
      />
    </section>

    <section class="space-y-3">
      <h3 class="text-highlighted text-sm font-semibold">页面显示</h3>
      <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs">页面标题</span>
          <USwitch
            aria-label="页面标题"
            :model-value="app.showPageHeader"
            @update:model-value="(value) => app.setShowPageHeader(Boolean(value))"
          />
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs">顶部路径</span>
          <USwitch
            aria-label="顶部路径"
            :model-value="app.showBreadcrumb"
            @update:model-value="(value) => app.setShowBreadcrumb(Boolean(value))"
          />
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs">页面标签</span>
          <USwitch
            aria-label="页面标签"
            :model-value="app.showTabs"
            @update:model-value="(value) => app.setShowTabs(Boolean(value))"
          />
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs">页脚</span>
          <USwitch
            aria-label="页脚"
            :model-value="app.showFooter"
            @update:model-value="(value) => app.setShowFooter(Boolean(value))"
          />
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs">侧边栏底部</span>
          <USwitch
            aria-label="侧边栏底部"
            :model-value="app.showSidebarFooter"
            @update:model-value="(value) => app.setShowSidebarFooter(Boolean(value))"
          />
        </div>
      </div>
    </section>
  </div>
</template>

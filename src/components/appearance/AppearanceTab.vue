<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UCollapsible from "@nuxt/ui/components/Collapsible.vue";
import UColorPicker from "@nuxt/ui/components/ColorPicker.vue";
import UPopover from "@nuxt/ui/components/Popover.vue";
import { computed } from "vue";

import SegmentedControl from "@/components/appearance/SegmentedControl.vue";
import TokenSlider from "@/components/appearance/TokenSlider.vue";
import { useColorMode } from "@/composables/use-color-mode";
import {
  DENSITY_OPTIONS,
  EASING_OPTIONS,
  FONT_OPTIONS,
  MOTION_OPTIONS,
  PALETTE_OPTIONS,
  TAB_TRANSITION_OPTIONS,
  TRANSITION_OPTIONS,
} from "@/lib/appearance/options";
import { STYLE_PRESETS, normalizeHexColor } from "@/lib/appearance/tokens";
import { useAppearanceStore } from "@/stores/appearance";

import type { ColorModePreference } from "@/composables/use-color-mode";
import type { AppearanceOption } from "@/lib/appearance/options";

const appearance = useAppearanceStore();
const colorMode = useColorMode();

const MODE_OPTIONS: ReadonlyArray<AppearanceOption<ColorModePreference>> = [
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
  { value: "system", label: "跟随系统" },
];

const modePreference = computed<ColorModePreference>(() => colorMode.preference.value);

/**
 * 匹配当前数值与预设；只有所有受控字段一致才算命中
 */
const activeStyle = computed<string | null>(() => {
  const match = STYLE_PRESETS.find(
    ({ config }) =>
      config.radius === appearance.radius
      && config.border === appearance.border
      && config.font === appearance.font
      && config.fontSize === appearance.fontSize
      && config.motion === appearance.motion
      && config.surface.strength === appearance.surface.strength
      && config.accent.strength === appearance.accent.strength,
  );

  return match?.id ?? null;
});

/**
 * 没有自定义色时使用当前色板的代表色，供取色器回显
 */
const pickerColor = computed<string>(
  () =>
    appearance.primaryColor ?? PALETTE_OPTIONS.find((option) => option.value === appearance.palette)?.hex ?? "#171717",
);

/**
 * 界面底色的预览色，与 applyAppearance 写入的强度公式保持一致
 */
const surfaceSwatch = computed<string>(
  () => `oklch(0.7 ${(appearance.surface.strength * 0.03).toFixed(4)} ${appearance.surface.hue})`,
);

/**
 * 强调色的预览色，与 applyAppearance 写入的强度公式保持一致
 */
const accentSwatch = computed<string>(
  () => `oklch(0.7 ${(appearance.accent.strength * 0.052).toFixed(4)} ${appearance.accent.hue})`,
);

/**
 * 只更新界面底色的色相，保留浓淡
 *
 * @param hue - 0–360 的色相
 */
const setSurfaceHue = (hue: number): void => {
  appearance.setSurface({ ...appearance.surface, hue });
};

/**
 * 只更新界面底色的浓淡，保留色相
 *
 * @param strength - 0–1 的浓淡
 */
const setSurfaceStrength = (strength: number): void => {
  appearance.setSurface({ ...appearance.surface, strength });
};

/**
 * 只更新强调色的色相，保留浓淡
 *
 * @param hue - 0–360 的色相
 */
const setAccentHue = (hue: number): void => {
  appearance.setAccent({ ...appearance.accent, hue });
};

/**
 * 只更新强调色的浓淡，保留色相
 *
 * @param strength - 0–1 的浓淡
 */
const setAccentStrength = (strength: number): void => {
  appearance.setAccent({ ...appearance.accent, strength });
};

/**
 * 取色器只在颜色实际变化时写回 store，避免与 store 同步形成重复更新
 *
 * @param value - 取色器回调的十六进制颜色
 */
const onColorPickerChange = (value: string | undefined): void => {
  if (value === undefined) return;
  if (normalizeHexColor(value) === pickerColor.value.toLowerCase()) return;
  appearance.setPrimaryColor(value);
};
</script>

<template>
  <div class="divide-default flex flex-col divide-y [&>*]:py-3.5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
    <section class="space-y-5">
      <h3 class="text-highlighted text-sm font-semibold">颜色</h3>

      <div class="space-y-2">
        <p class="text-muted text-xs">颜色模式</p>
        <SegmentedControl
          :model-value="modePreference"
          :options="MODE_OPTIONS"
          @update:model-value="colorMode.setPreference"
        />
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <p class="text-muted text-xs">品牌色</p>
          <UPopover :content="{ side: 'left', align: 'center', collisionPadding: 12 }">
            <UButton label="自定义颜色" color="neutral" variant="outline" size="sm">
              <template #leading>
                <span :style="{ backgroundColor: pickerColor }" class="ring-default size-3 rounded-full ring-1" />
              </template>
            </UButton>
            <template #content>
              <div class="w-60 space-y-2 p-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-muted font-mono text-xs">{{ pickerColor.toLowerCase() }}</span>
                  <UButton
                    v-if="appearance.primaryColor !== null"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    label="清除自定义色"
                    @click="appearance.setPrimaryColor(null)"
                  />
                </div>
                <UColorPicker
                  :model-value="pickerColor"
                  format="hex"
                  size="sm"
                  @update:model-value="onColorPickerChange"
                />
              </div>
            </template>
          </UPopover>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            v-for="option in PALETTE_OPTIONS"
            :key="option.value"
            size="sm"
            :aria-pressed="appearance.primaryColor === null && appearance.palette === option.value"
            :color="appearance.primaryColor === null && appearance.palette === option.value ? 'primary' : 'neutral'"
            :variant="appearance.primaryColor === null && appearance.palette === option.value ? 'solid' : 'outline'"
            @click="appearance.setPalette(option.value)"
          >
            <span
              class="ring-default me-1 inline-block size-2.5 rounded-full ring-1"
              :style="{ backgroundColor: option.swatch }"
            />
            {{ option.label }}
          </UButton>
        </div>
        <div v-if="appearance.primaryColor !== null" class="text-muted flex items-center gap-2 text-xs">
          <span
            class="ring-default inline-block size-3 rounded-full ring-1"
            :style="{ backgroundColor: appearance.primaryColor }"
          />
          <span class="font-mono">{{ appearance.primaryColor }}</span>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            label="清除自定义色"
            @click="appearance.setPrimaryColor(null)"
          />
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-muted text-xs">预设风格</p>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            v-for="style in STYLE_PRESETS"
            :key="style.id"
            size="sm"
            :aria-pressed="activeStyle === style.id"
            :color="activeStyle === style.id ? 'primary' : 'neutral'"
            :variant="activeStyle === style.id ? 'solid' : 'outline'"
            :label="style.label"
            @click="appearance.applyStyle(style.id)"
          />
        </div>
      </div>
    </section>

    <section class="space-y-5">
      <h3 class="text-highlighted text-sm font-semibold">形状与文字</h3>
      <TokenSlider
        label="圆角"
        :display="`${appearance.radius.toFixed(3)} rem`"
        :model-value="appearance.radius"
        :min="0"
        :max="1.25"
        :step="0.025"
        @update:model-value="appearance.setRadius"
      />
      <div class="space-y-2">
        <p class="text-muted text-xs">字体</p>
        <SegmentedControl
          :model-value="appearance.font"
          :options="FONT_OPTIONS"
          @update:model-value="appearance.setFont"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">密度</p>
        <SegmentedControl
          :model-value="appearance.density"
          :options="DENSITY_OPTIONS"
          @update:model-value="appearance.setDensity"
        />
      </div>
    </section>

    <section class="space-y-5">
      <h3 class="text-highlighted text-sm font-semibold">动画</h3>
      <div class="space-y-2">
        <p class="text-muted text-xs">动画效果</p>
        <SegmentedControl
          :model-value="appearance.motion"
          :options="MOTION_OPTIONS"
          @update:model-value="appearance.setMotion"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">页面切换</p>
        <SegmentedControl
          :model-value="appearance.pageTransition"
          :options="TRANSITION_OPTIONS"
          @update:model-value="appearance.setPageTransition"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">标签切换</p>
        <SegmentedControl
          :model-value="appearance.tabTransition"
          :options="TAB_TRANSITION_OPTIONS"
          @update:model-value="appearance.setTabTransition"
        />
      </div>
      <TokenSlider
        label="动画时长"
        :display="`${appearance.motionDuration} ms`"
        :model-value="appearance.motionDuration"
        :min="80"
        :max="800"
        :step="20"
        @update:model-value="appearance.setMotionDuration"
      />
      <div class="space-y-2">
        <p class="text-muted text-xs">速度曲线</p>
        <SegmentedControl
          :model-value="appearance.motionEasing"
          :options="EASING_OPTIONS"
          @update:model-value="appearance.setMotionEasing"
        />
      </div>
    </section>

    <section class="space-y-3">
      <UCollapsible>
        <template #default="{ open }">
          <UButton
            color="neutral"
            variant="ghost"
            block
            class="justify-between px-0"
            :trailing-icon="open ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
          >
            <span class="text-highlighted text-sm font-semibold">高级设置</span>
          </UButton>
        </template>
        <template #content>
          <div class="space-y-5 pt-3">
            <div class="grid gap-5 sm:grid-cols-2">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-muted text-xs">界面底色</span>
                  <span
                    class="ring-default inline-block size-3 rounded-full ring-1"
                    :style="{ backgroundColor: surfaceSwatch }"
                  />
                </div>
                <TokenSlider
                  label="颜色"
                  aria-label="界面底色颜色"
                  :display="`${appearance.surface.hue}°`"
                  :model-value="appearance.surface.hue"
                  :min="0"
                  :max="360"
                  :step="1"
                  @update:model-value="setSurfaceHue"
                />
                <TokenSlider
                  label="浓淡"
                  aria-label="界面底色浓淡"
                  :display="`${Math.round(appearance.surface.strength * 100)}%`"
                  :model-value="appearance.surface.strength"
                  :min="0"
                  :max="1"
                  :step="0.01"
                  @update:model-value="setSurfaceStrength"
                />
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-muted text-xs">强调色</span>
                  <span
                    class="ring-default inline-block size-3 rounded-full ring-1"
                    :style="{ backgroundColor: accentSwatch }"
                  />
                </div>
                <TokenSlider
                  label="颜色"
                  aria-label="强调色颜色"
                  :display="`${appearance.accent.hue}°`"
                  :model-value="appearance.accent.hue"
                  :min="0"
                  :max="360"
                  :step="1"
                  @update:model-value="setAccentHue"
                />
                <TokenSlider
                  label="浓淡"
                  aria-label="强调色浓淡"
                  :display="`${Math.round(appearance.accent.strength * 100)}%`"
                  :model-value="appearance.accent.strength"
                  :min="0"
                  :max="1"
                  :step="0.01"
                  @update:model-value="setAccentStrength"
                />
              </div>
            </div>
            <TokenSlider
              label="边框明显度"
              :display="appearance.border.toFixed(2)"
              :model-value="appearance.border"
              :min="0"
              :max="1"
              :step="0.05"
              @update:model-value="appearance.setBorder"
            />
            <TokenSlider
              label="基础字号"
              :display="`${appearance.fontSize} px`"
              :model-value="appearance.fontSize"
              :min="14"
              :max="17"
              :step="1"
              @update:model-value="appearance.setFontSize"
            />
          </div>
        </template>
      </UCollapsible>
    </section>
  </div>
</template>

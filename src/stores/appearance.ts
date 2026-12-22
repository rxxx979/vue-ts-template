import { defineStore } from "pinia";
import { ref } from "vue";

import {
  DEFAULT_APPEARANCE,
  PALETTE_HUES,
  STYLE_PRESETS,
  hueFromHex,
  normalizeAppearance,
  normalizeHexColor,
} from "@/lib/appearance/tokens";
import { persistedStore } from "@/lib/storage/persist";

import type {
  AppearanceConfig,
  AppearanceStyleId,
  PageTransition,
  TabTransition,
  ThemeTint,
  TokenDensity,
  TokenFont,
  TokenMotion,
  TokenMotionEasing,
  TokenPalette,
} from "@/lib/appearance/tokens";

/**
 * 持久化键
 */
const STORAGE_KEY = "appearance";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 3;

const persisted = persistedStore<AppearanceConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeAppearance,
  pick: [
    "palette",
    "primaryColor",
    "surface",
    "accent",
    "radius",
    "border",
    "font",
    "fontSize",
    "motion",
    "density",
    "pageTransition",
    "tabTransition",
    "motionDuration",
    "motionEasing",
  ],
});

/**
 * 外观 store：持久化通用设计 Token 配置
 */
export const useAppearanceStore = defineStore(
  "appearance",
  () => {
    const stored = persisted.read();

    const palette = ref<TokenPalette>(stored.palette);
    const primaryColor = ref<string | null>(stored.primaryColor);
    const surface = ref<ThemeTint>({ ...stored.surface });
    const accent = ref<ThemeTint>({ ...stored.accent });
    const radius = ref<number>(stored.radius);
    const border = ref<number>(stored.border);
    const font = ref<TokenFont>(stored.font);
    const fontSize = ref<number>(stored.fontSize);
    const density = ref<TokenDensity>(stored.density);
    const motion = ref<TokenMotion>(stored.motion);
    const pageTransition = ref<PageTransition>(stored.pageTransition);
    const tabTransition = ref<TabTransition>(stored.tabTransition);
    const motionDuration = ref<number>(stored.motionDuration);
    const motionEasing = ref<TokenMotionEasing>(stored.motionEasing);
    const panelOpen = ref(false);

    /**
     * 汇总当前配置
     *
     * @returns 完整的外观配置
     */
    const snapshot = (): AppearanceConfig => ({
      palette: palette.value,
      primaryColor: primaryColor.value,
      surface: { ...surface.value },
      accent: { ...accent.value },
      radius: radius.value,
      border: border.value,
      font: font.value,
      fontSize: fontSize.value,
      density: density.value,
      motion: motion.value,
      pageTransition: pageTransition.value,
      tabTransition: tabTransition.value,
      motionDuration: motionDuration.value,
      motionEasing: motionEasing.value,
    });

    /**
     * 用外部配置覆盖当前状态
     *
     * @param config - 待应用的配置
     */
    const applyConfig = (config: AppearanceConfig): void => {
      palette.value = config.palette;
      primaryColor.value = config.primaryColor;
      surface.value = { ...config.surface };
      accent.value = { ...config.accent };
      radius.value = config.radius;
      border.value = config.border;
      font.value = config.font;
      fontSize.value = config.fontSize;
      density.value = config.density;
      motion.value = config.motion;
      pageTransition.value = config.pageTransition;
      tabTransition.value = config.tabTransition;
      motionDuration.value = config.motionDuration;
      motionEasing.value = config.motionEasing;
    };

    persisted.sync(snapshot, applyConfig);

    /**
     * 让中性表面跟随当前品牌色相
     *
     * @param hue - 品牌色色相
     */
    const syncTintHues = (hue: number): void => {
      surface.value = { ...surface.value, hue };
      accent.value = { ...accent.value, hue };
    };

    /**
     * 切换品牌色板，同时清除自定义品牌色
     *
     * @param next - 目标色板
     */
    const setPalette = (next: TokenPalette): void => {
      palette.value = next;
      primaryColor.value = null;
      syncTintHues(PALETTE_HUES[next]);
    };

    /**
     * 设置自定义品牌色；传 null 回到当前色板
     *
     * @param next - #rrggbb 颜色或 null
     */
    const setPrimaryColor = (next: string | null): void => {
      primaryColor.value = normalizeHexColor(next);
      const hue = primaryColor.value === null ? PALETTE_HUES[palette.value] : hueFromHex(primaryColor.value);
      if (hue !== null) syncTintHues(hue);
    };

    const setSurface = (next: ThemeTint): void => {
      surface.value = { ...next };
    };

    const setAccent = (next: ThemeTint): void => {
      accent.value = { ...next };
    };

    const setRadius = (next: number): void => {
      radius.value = next;
    };

    const setBorder = (next: number): void => {
      border.value = next;
    };

    const setFont = (next: TokenFont): void => {
      font.value = next;
    };

    const setFontSize = (next: number): void => {
      fontSize.value = next;
    };

    const setDensity = (next: TokenDensity): void => {
      density.value = next;
    };

    const setMotion = (next: TokenMotion): void => {
      motion.value = next;
    };

    const setPageTransition = (next: PageTransition): void => {
      pageTransition.value = next;
    };

    const setTabTransition = (next: TabTransition): void => {
      tabTransition.value = next;
    };

    const setMotionDuration = (next: number): void => {
      motionDuration.value = next;
    };

    const setMotionEasing = (next: TokenMotionEasing): void => {
      motionEasing.value = next;
    };

    /**
     * 应用一键风格（不改色板、品牌色与明暗模式）
     *
     * @param style - 风格标识
     */
    const applyStyle = (style: AppearanceStyleId): void => {
      const target = STYLE_PRESETS.find((preset) => preset.id === style);
      if (target === undefined) return;
      surface.value = { ...target.config.surface, hue: surface.value.hue };
      accent.value = { ...target.config.accent, hue: accent.value.hue };
      radius.value = target.config.radius;
      border.value = target.config.border;
      font.value = target.config.font;
      fontSize.value = target.config.fontSize;
      motion.value = target.config.motion;
    };

    /**
     * 导入配置：非法字段会被补全为默认值
     *
     * @param config - 任意来源的配置
     */
    const importConfig = (config: unknown): void => {
      applyConfig(normalizeAppearance(config));
    };

    /**
     * 打开或关闭外观面板
     *
     * @param next - 是否打开
     */
    const setPanelOpen = (next: boolean): void => {
      panelOpen.value = next;
    };

    /**
     * 恢复默认外观
     */
    const reset = (): void => {
      applyConfig({
        ...DEFAULT_APPEARANCE,
        surface: { ...DEFAULT_APPEARANCE.surface },
        accent: { ...DEFAULT_APPEARANCE.accent },
      });
    };

    return {
      palette,
      primaryColor,
      surface,
      accent,
      radius,
      border,
      font,
      fontSize,
      density,
      motion,
      pageTransition,
      tabTransition,
      motionDuration,
      motionEasing,
      panelOpen,
      snapshot,
      setPalette,
      setPrimaryColor,
      setSurface,
      setAccent,
      setRadius,
      setBorder,
      setFont,
      setFontSize,
      setDensity,
      setMotion,
      setPageTransition,
      setTabTransition,
      setMotionDuration,
      setMotionEasing,
      applyStyle,
      importConfig,
      setPanelOpen,
      reset,
    };
  },
  {
    persist: persisted.persist,
  },
);

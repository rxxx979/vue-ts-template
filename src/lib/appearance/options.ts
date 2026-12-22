import type {
  PageTransition,
  TabTransition,
  TokenDensity,
  TokenFont,
  TokenMotion,
  TokenMotionEasing,
  TokenPalette,
} from "@/lib/appearance/tokens";

/**
 * 通用选项描述
 */
export interface AppearanceOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly swatch?: string;
}

/**
 * 品牌色板选项
 */
export interface PaletteOption extends AppearanceOption<TokenPalette> {
  readonly hex: string;
}

/**
 * 品牌色板（顺序与面板展示顺序一致）
 */
export const PALETTE_OPTIONS: readonly PaletteOption[] = [
  { value: "neutral", label: "中性", hex: "#171717", swatch: "var(--app-swatch-neutral)" },
  { value: "blue", label: "远山蓝", hex: "#3b82f6", swatch: "var(--app-swatch-blue)" },
  { value: "indigo", label: "靛蓝", hex: "#4f46e5", swatch: "var(--app-swatch-indigo)" },
  { value: "violet", label: "紫罗兰", hex: "#8b5cf6", swatch: "var(--app-swatch-violet)" },
  { value: "emerald", label: "青翠", hex: "#10b981", swatch: "var(--app-swatch-emerald)" },
  { value: "cyan", label: "湖青", hex: "#06b6d4", swatch: "var(--app-swatch-cyan)" },
  { value: "amber", label: "琥珀", hex: "#f59e0b", swatch: "var(--app-swatch-amber)" },
  { value: "orange", label: "暖橙", hex: "#f97316", swatch: "var(--app-swatch-orange)" },
  { value: "rose", label: "玫瑰", hex: "#f43f5e", swatch: "var(--app-swatch-rose)" },
];

/**
 * 字体选项
 */
export const FONT_OPTIONS: ReadonlyArray<AppearanceOption<TokenFont>> = [
  { value: "geist", label: "Geist" },
  { value: "sans", label: "无衬线" },
  { value: "serif", label: "衬线" },
  { value: "mono", label: "等宽" },
];

/**
 * 密度选项
 */
export const DENSITY_OPTIONS: ReadonlyArray<AppearanceOption<TokenDensity>> = [
  { value: "comfortable", label: "舒适" },
  { value: "compact", label: "紧凑" },
];

/**
 * 动效偏好选项
 */
export const MOTION_OPTIONS: ReadonlyArray<AppearanceOption<TokenMotion>> = [
  { value: "full", label: "完整" },
  { value: "auto", label: "跟随系统" },
  { value: "reduced", label: "减少" },
];

/**
 * 缓动选项
 */
export const EASING_OPTIONS: ReadonlyArray<AppearanceOption<TokenMotionEasing>> = [
  { value: "ease-out", label: "平滑" },
  { value: "ease-in-out", label: "柔和" },
  { value: "linear", label: "线性" },
  { value: "spring", label: "弹性" },
];

/**
 * 页面入场选项
 */
export const TRANSITION_OPTIONS: ReadonlyArray<AppearanceOption<PageTransition>> = [
  { value: "fade", label: "淡入" },
  { value: "slide", label: "上浮" },
  { value: "scale", label: "缩放" },
  { value: "blur", label: "模糊" },
  { value: "flip", label: "翻转" },
  { value: "none", label: "无" },
];

/**
 * 标签页动效选项
 */
export const TAB_TRANSITION_OPTIONS: ReadonlyArray<AppearanceOption<TabTransition>> = [
  { value: "scale", label: "缩放" },
  { value: "fade", label: "淡入" },
  { value: "slide", label: "上浮" },
  { value: "none", label: "无" },
];

import { z } from "zod";

import { ensureContrast } from "@/lib/appearance/color";
import { hexColorSchema, withFallback } from "@/lib/validation";

/**
 * 通用设计 Token 模型与 DOM 应用
 *
 * 品牌色板、字体、密度与动效偏好通过 `data-*` 属性映射到 CSS Token； 色调、圆角、边框强度、动效时长与根字号写内联 CSS 变量。首帧只同步明暗模式，其余 Token 在 Vue 挂载后应用。
 */

/**
 * 品牌色板
 */
export type TokenPalette = "neutral" | "blue" | "indigo" | "violet" | "emerald" | "cyan" | "amber" | "orange" | "rose";

/**
 * 各色板的色相：中性表面跟主色保持同一色系
 */
export const PALETTE_HUES: Record<TokenPalette, number> = {
  neutral: 250,
  blue: 260,
  indigo: 275,
  violet: 300,
  emerald: 160,
  cyan: 200,
  amber: 65,
  orange: 45,
  rose: 15,
};

/**
 * 界面字体
 */
export type TokenFont = "geist" | "sans" | "serif" | "mono";

/**
 * 界面密度
 */
export type TokenDensity = "comfortable" | "compact";

/**
 * 动效偏好
 */
export type TokenMotion = "full" | "reduced" | "auto";

/**
 * 动效缓动
 */
export type TokenMotionEasing = "ease-out" | "ease-in-out" | "linear" | "spring";

/**
 * 页面入场方式
 */
export type PageTransition = "fade" | "slide" | "scale" | "none";

/**
 * 一键风格标识
 */
export type AppearanceStyleId = "default" | "minimal" | "paper" | "contrast" | "soft";

/**
 * 色调配置：色相（0–360）与强度（0–1）
 */
export interface ThemeTint {
  readonly hue: number;
  readonly strength: number;
}

/**
 * 外观设计 Token 配置
 */
export interface AppearanceConfig {
  /**
   * 品牌主色色板
   */
  readonly palette: TokenPalette;
  /**
   * 自定义品牌色（#rrggbb）；null 时使用色板
   */
  readonly primaryColor: string | null;
  /**
   * 界面色调
   */
  readonly surface: ThemeTint;
  /**
   * 强调色调
   */
  readonly accent: ThemeTint;
  /**
   * 圆角基准（rem）
   */
  readonly radius: number;
  /**
   * 边框强度（0–1）
   */
  readonly border: number;
  /**
   * 界面字体
   */
  readonly font: TokenFont;
  /**
   * 根字号（px）
   */
  readonly fontSize: number;
  /**
   * 动效偏好
   */
  readonly motion: TokenMotion;
  /**
   * 界面密度
   */
  readonly density: TokenDensity;
  /**
   * 页面入场方式
   */
  readonly pageTransition: PageTransition;
  /**
   * 动效时长（ms）
   */
  readonly motionDuration: number;
  /**
   * 动效缓动
   */
  readonly motionEasing: TokenMotionEasing;
}

/**
 * 一键风格配置
 */
export interface AppearanceStylePreset {
  /**
   * 风格标识
   */
  readonly id: AppearanceStyleId;
  /**
   * 展示名称
   */
  readonly label: string;
  /**
   * 覆盖的 Token 字段
   */
  readonly config: Pick<AppearanceConfig, "surface" | "accent" | "radius" | "border" | "font" | "fontSize" | "motion">;
}

/**
 * 默认界面色调（跟随默认蓝色主色）
 */
export const DEFAULT_SURFACE: ThemeTint = { hue: PALETTE_HUES.blue, strength: 0.18 };

/**
 * 默认强调色（跟随默认蓝色主色）
 */
export const DEFAULT_ACCENT: ThemeTint = { hue: PALETTE_HUES.blue, strength: 0.1 };

/**
 * 默认外观配置
 */
export const DEFAULT_APPEARANCE: AppearanceConfig = {
  palette: "blue",
  primaryColor: null,
  surface: DEFAULT_SURFACE,
  accent: DEFAULT_ACCENT,
  radius: 0.625,
  border: 0.4,
  font: "geist",
  fontSize: 16,
  motion: "full",
  density: "comfortable",
  pageTransition: "slide",
  motionDuration: 200,
  motionEasing: "ease-out",
};

/**
 * 内置一键风格
 */
export const STYLE_PRESETS: readonly AppearanceStylePreset[] = [
  {
    id: "default",
    label: "默认",
    config: {
      surface: { ...DEFAULT_SURFACE },
      accent: { ...DEFAULT_ACCENT },
      radius: 0.625,
      border: 0.4,
      font: "geist",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "minimal",
    label: "极简",
    config: {
      surface: { hue: 250, strength: 0.06 },
      accent: { hue: 250, strength: 0.02 },
      radius: 0.5,
      border: 0.25,
      font: "sans",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "paper",
    label: "纸感",
    config: {
      surface: { hue: 70, strength: 0.35 },
      accent: { hue: 70, strength: 0.08 },
      radius: 0.45,
      border: 0.55,
      font: "serif",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "contrast",
    label: "高对比",
    config: {
      surface: { hue: 250, strength: 0 },
      accent: { hue: 250, strength: 0 },
      radius: 0.5,
      border: 0.9,
      font: "sans",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "soft",
    label: "柔和",
    config: {
      surface: { hue: 250, strength: 0.3 },
      accent: { hue: 250, strength: 0.15 },
      radius: 1,
      border: 0.15,
      font: "geist",
      fontSize: 16,
      motion: "full",
    },
  },
];

/**
 * 把数值限制在闭区间内
 *
 * @param value - 原始值
 * @param min - 下限
 * @param max - 上限
 *
 * @returns 限制后的值
 */
const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

/**
 * 品牌色校验：统一为小写；非法或缺失时回退为跟随色板
 */
const normalizedHexColorSchema = hexColorSchema.transform((value) => value.toLowerCase());
const nullableHexColorSchema = withFallback(normalizedHexColorSchema.nullable(), null);

/**
 * 校验并规范化 #rrggbb 颜色值
 *
 * @param value - 原始值
 *
 * @returns 小写十六进制颜色或 null
 */
export const normalizeHexColor = (value: unknown): string | null => nullableHexColorSchema.parse(value);

/**
 * 把 #rrggbb 颜色转换为色相
 *
 * @param value - 颜色值
 *
 * @returns 0–360 的色相；灰色返回 null
 */
export const hueFromHex = (value: string): number | null => {
  const color = normalizeHexColor(value);
  if (color === null) return null;
  const r = Number.parseInt(color.slice(1, 3), 16) / 255;
  const g = Number.parseInt(color.slice(3, 5), 16) / 255;
  const b = Number.parseInt(color.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return null;
  let hue: number;
  if (max === r) hue = (g - b) / delta;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return Math.round((hue * 60 + 360) % 360);
};

/**
 * 色调字段分别限幅；整个色调对象损坏时回退到默认值
 *
 * @param fallback - 字段缺失或损坏时的默认色调
 *
 * @returns 校验并限幅后的色调 schema
 */
const tintSchema = (fallback: ThemeTint): z.ZodType<ThemeTint> =>
  withFallback(
    z.object({
      hue: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 0, 360)),
        fallback.hue,
      ),
      strength: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 0, 1)),
        fallback.strength,
      ),
    }),
    fallback,
  );

/**
 * 外观字段逐项校验并限幅；旧版默认冷灰色相会迁移到当前品牌色系
 */
const appearanceSchema = withFallback(
  z
    .object({
      palette: withFallback(
        z.enum(["neutral", "blue", "indigo", "violet", "emerald", "cyan", "amber", "orange", "rose"]),
        DEFAULT_APPEARANCE.palette,
      ),
      primaryColor: nullableHexColorSchema,
      surface: tintSchema(DEFAULT_SURFACE),
      accent: tintSchema(DEFAULT_ACCENT),
      radius: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 0, 1.25)),
        DEFAULT_APPEARANCE.radius,
      ),
      border: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 0, 1)),
        DEFAULT_APPEARANCE.border,
      ),
      font: withFallback(z.enum(["geist", "sans", "serif", "mono"]), DEFAULT_APPEARANCE.font),
      fontSize: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 14, 17)),
        DEFAULT_APPEARANCE.fontSize,
      ),
      motion: withFallback(z.enum(["full", "reduced", "auto"]), DEFAULT_APPEARANCE.motion),
      density: withFallback(z.enum(["comfortable", "compact"]), "comfortable"),
      pageTransition: withFallback(z.enum(["fade", "slide", "scale", "none"]), DEFAULT_APPEARANCE.pageTransition),
      motionDuration: withFallback(
        z
          .number()
          .finite()
          .transform((value) => clamp(value, 80, 800)),
        DEFAULT_APPEARANCE.motionDuration,
      ),
      motionEasing: withFallback(
        z.enum(["ease-out", "ease-in-out", "linear", "spring"]),
        DEFAULT_APPEARANCE.motionEasing,
      ),
    })
    .transform((config) => {
      // 旧版默认冷灰色相在切换品牌色板后自动接入新色系
      if (config.palette === "neutral") return config;
      const hue = PALETTE_HUES[config.palette];
      const surface =
        config.surface.hue === 240 || config.surface.hue === 250 ? { ...config.surface, hue } : config.surface;
      const accent = config.accent.hue === 225 || config.accent.hue === 250 ? { ...config.accent, hue } : config.accent;
      return { ...config, surface, accent };
    }),
  DEFAULT_APPEARANCE,
);

/**
 * 校验并补全任意来源的外观配置
 *
 * @param value - 待校验值
 *
 * @returns 完整的外观配置
 */
export const normalizeAppearance = (value: unknown): AppearanceConfig => appearanceSchema.parse(value);

/**
 * 把外观配置写到 `<html>`
 *
 * @param root - 文档根元素
 * @param config - 外观配置
 */
export const applyAppearance = (root: HTMLElement, config: AppearanceConfig): void => {
  root.dataset.palette = config.palette;
  root.dataset.font = config.font;
  root.dataset.density = config.density;
  root.dataset.motion = config.motion;
  root.dataset.easing = config.motionEasing;
  root.style.setProperty("--app-surface-h", String(config.surface.hue));
  root.style.setProperty("--app-surface-c", (config.surface.strength * 0.03).toFixed(4));
  root.style.setProperty("--app-accent-h", String(config.accent.hue));
  root.style.setProperty("--app-accent-c", (config.accent.strength * 0.08).toFixed(4));
  root.style.setProperty("--border-strength", String(config.border));
  root.style.setProperty("--app-motion-duration", `${config.motionDuration}ms`);
  root.style.setProperty("--ui-radius", `${config.radius}rem`);
  root.style.fontSize = `${config.fontSize}px`;
  root.style.removeProperty("--ui-primary");
  if (config.primaryColor === null) {
    delete root.dataset.customPrimary;
    root.style.removeProperty("--app-primary-light");
    root.style.removeProperty("--app-primary-dark");
  } else {
    root.dataset.customPrimary = "true";
    root.style.setProperty("--app-primary-light", ensureContrast(config.primaryColor, "#ffffff"));
    root.style.setProperty("--app-primary-dark", ensureContrast(config.primaryColor, "#18181b"));
  }
};

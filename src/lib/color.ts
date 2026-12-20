/**
 * 自定义品牌色的对比度辅助
 *
 * 颜色选择器可以取任意十六进制颜色；应用前在浅色与深色背景下 分别向黑或白混合到满足对比度要求，保留原始色相。
 */

type Rgb = readonly [number, number, number];

/**
 * 解析 #rrggbb 为 0–255 的通道
 *
 * @param hex - 十六进制颜色
 *
 * @returns SRGB 通道；非法值返回 null
 */
const parseHex = (hex: string): Rgb | null => {
  if (!hexColorSchema.safeParse(hex).success) return null;
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
};

/**
 * SRGB 通道转线性光
 *
 * @param channel - 0–255 的通道
 *
 * @returns 线性光值
 */
const toLinear = (channel: number): number => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

/**
 * WCAG 相对亮度
 *
 * @param rgb - SRGB 通道
 *
 * @returns 0–1 的相对亮度
 */
const luminance = (rgb: Rgb): number =>
  0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);

/**
 * WCAG 对比度
 *
 * @param first - 第一个颜色
 * @param second - 第二个颜色
 *
 * @returns 对比度
 */
const contrastRatio = (first: Readonly<Rgb>, second: Readonly<Rgb>): number => {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

/**
 * 向黑或白混合
 *
 * @param rgb - 原始通道
 * @param amount - 混合比例（0–1）
 * @param lighten - True 表示向白混合，false 表示向黑混合
 *
 * @returns 混合后的通道
 */
const mix = (rgb: Readonly<Rgb>, amount: number, lighten: boolean): Rgb => {
  const target = lighten ? 255 : 0;
  return [
    Math.round(rgb[0] + (target - rgb[0]) * amount),
    Math.round(rgb[1] + (target - rgb[1]) * amount),
    Math.round(rgb[2] + (target - rgb[2]) * amount),
  ];
};

/**
 * 调整颜色直到与背景达到指定对比度
 *
 * @param hex - 原始颜色
 * @param against - 背景颜色
 * @param minimum - 最低对比度
 *
 * @returns 满足对比度要求的 #rrggbb
 */
export const ensureContrast = (hex: string, against: string, minimum = 4.5): string => {
  const color = parseHex(hex);
  const background = parseHex(against);
  if (color === null || background === null) return hex;
  if (contrastRatio(color, background) >= minimum) return hex.toLowerCase();

  const lighten = luminance(background) < 0.5;
  let low = 0;
  let high = 1;
  let best = 1;

  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    if (contrastRatio(mix(color, middle, lighten), background) >= minimum) {
      best = middle;
      high = middle;
    } else {
      low = middle;
    }
  }

  const result = mix(color, best, lighten);
  return `#${result.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
};
import { hexColorSchema } from "@/lib/validation";

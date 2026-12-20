import type { AppearanceOption } from "@/lib/appearance/options";
import type { TokenDensity } from "@/lib/appearance/tokens";
import type {
  ContentWidth,
  HeaderHeight,
  HeaderStyle,
  MenuDisplay,
  ShellLayout,
  SidebarCollapsible,
  SidebarSide,
  SidebarVariant,
} from "@/stores/layout";

/**
 * 侧边栏位置选项
 */
export const SIDE_OPTIONS: ReadonlyArray<AppearanceOption<SidebarSide>> = [
  { value: "left", label: "左侧" },
  { value: "right", label: "右侧" },
];

/**
 * 侧边栏外观选项（浮动布局下固定使用 floating 形态）
 */
export const VARIANT_OPTIONS: ReadonlyArray<AppearanceOption<SidebarVariant>> = [
  { value: "inset", label: "无边框" },
  { value: "sidebar", label: "标准" },
];

/**
 * 侧边栏收起方式选项
 */
export const COLLAPSIBLE_OPTIONS: ReadonlyArray<AppearanceOption<SidebarCollapsible>> = [
  { value: "icon", label: "只显示图标" },
  { value: "offcanvas", label: "完全收起" },
];

/**
 * 展开状态下的菜单显示选项
 */
export const MENU_DISPLAY_OPTIONS: ReadonlyArray<AppearanceOption<MenuDisplay>> = [
  { value: "text", label: "仅文字" },
  { value: "icon-text", label: "图标和文字" },
];

/**
 * 整体布局选项
 */
export const SHELL_LAYOUT_OPTIONS: ReadonlyArray<AppearanceOption<ShellLayout>> = [
  { value: "docked", label: "贴边" },
  { value: "floating", label: "整体浮动" },
];

/**
 * 界面大小档位
 */
export type LayoutScale = "compact" | "standard" | "relaxed";

/**
 * 界面大小预设：同时控制布局尺寸与外观密度
 */
export interface LayoutScalePreset extends AppearanceOption<LayoutScale> {
  readonly width: number;
  readonly headerHeight: HeaderHeight;
  readonly contentPadding: number;
  readonly density: TokenDensity;
}

/**
 * 界面大小预设参数；标准档使用默认布局值
 */
export const LAYOUT_SCALE_PRESETS: readonly LayoutScalePreset[] = [
  {
    value: "compact",
    label: "紧凑",
    width: 14,
    headerHeight: "compact",
    contentPadding: 16,
    density: "compact",
  },
  {
    value: "standard",
    label: "标准",
    width: 16,
    headerHeight: "standard",
    contentPadding: 16,
    density: "comfortable",
  },
  {
    value: "relaxed",
    label: "宽松",
    width: 18,
    headerHeight: "standard",
    contentPadding: 24,
    density: "comfortable",
  },
];

/**
 * 界面大小选择项（从预设投影，供 SegmentedControl 使用）
 */
export const LAYOUT_SCALE_OPTIONS: ReadonlyArray<AppearanceOption<LayoutScale>> = LAYOUT_SCALE_PRESETS;

/**
 * 顶栏滚动行为选项
 */
export const STICKY_HEADER_OPTIONS: ReadonlyArray<AppearanceOption<"fixed" | "scroll">> = [
  { value: "fixed", label: "固定" },
  { value: "scroll", label: "随内容滚动" },
];

/**
 * 内容区宽度选项
 */
export const CONTENT_WIDTH_OPTIONS: ReadonlyArray<AppearanceOption<ContentWidth>> = [
  { value: "fluid", label: "全宽" },
  { value: "boxed", label: "固定宽度" },
];

/**
 * 顶栏材质选项
 */
export const HEADER_STYLE_OPTIONS: ReadonlyArray<AppearanceOption<HeaderStyle>> = [
  { value: "glass", label: "毛玻璃" },
  { value: "solid", label: "纯色" },
];

/**
 * 顶栏高度选项
 */
export const HEADER_HEIGHT_OPTIONS: ReadonlyArray<AppearanceOption<HeaderHeight>> = [
  { value: "standard", label: "标准" },
  { value: "compact", label: "紧凑" },
];

/**
 * 查找选项的可读标签
 *
 * @param options - 选项列表
 * @param value - 当前值
 *
 * @returns 对应的可读标签
 */
export const optionLabel = <T extends string>(options: ReadonlyArray<AppearanceOption<T>>, value: T): string =>
  options.find((option) => option.value === value)?.label ?? value;

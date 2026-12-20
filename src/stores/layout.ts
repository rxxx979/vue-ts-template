import { defineStore } from "pinia";
import { ref } from "vue";
import { z } from "zod";

import { persistedStore } from "@/lib/storage/persist";
import { withFallback } from "@/lib/validation";

/**
 * 侧边栏位置
 */
export type SidebarSide = "left" | "right";

/**
 * 侧边栏视觉变体
 *
 * Floating 仅由整体浮动外壳强制使用，不是贴边布局里的可选变体。
 */
export type SidebarVariant = "inset" | "floating" | "sidebar";

/**
 * 折叠方式
 */
export type SidebarCollapsible = "icon" | "offcanvas";

/**
 * 侧栏菜单项的显示方式
 */
export type MenuDisplay = "text" | "icon-text";

/**
 * 外壳布局
 */
export type ShellLayout = "docked" | "floating";

/**
 * 内容区宽度
 */
export type ContentWidth = "fluid" | "boxed";

/**
 * 顶栏高度
 */
export type HeaderHeight = "compact" | "standard";

/**
 * 顶栏材质
 */
export type HeaderStyle = "glass" | "solid";

/**
 * 布局配置
 */
export interface LayoutConfig {
  readonly side: SidebarSide;
  readonly variant: SidebarVariant;
  readonly collapsible: SidebarCollapsible;
  readonly menuDisplay: MenuDisplay;
  readonly shellLayout: ShellLayout;
  readonly width: number;
  readonly floatingGap: number;
  readonly open: boolean;
  readonly contentWidth: ContentWidth;
  readonly headerHeight: HeaderHeight;
  readonly contentPadding: number;
  readonly headerStyle: HeaderStyle;
  readonly stickyHeader: boolean;
}

/**
 * 持久化键
 */
const STORAGE_KEY = "layout";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 12;

/**
 * 默认布局
 */
export const DEFAULT_LAYOUT: LayoutConfig = {
  side: "left",
  variant: "inset",
  collapsible: "icon",
  menuDisplay: "icon-text",
  shellLayout: "docked",
  width: 16,
  floatingGap: 1,
  open: true,
  contentWidth: "fluid",
  headerHeight: "standard",
  contentPadding: 16,
  headerStyle: "glass",
  stickyHeader: true,
};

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
 * 读取后的 variant 只保留 inset / sidebar；整体回退也需要收窄到该类型
 */
const LAYOUT_FALLBACK = { ...DEFAULT_LAYOUT, variant: "inset" as const };

/**
 * 字段级校验；旧版内边距字符串 none / wide 在这里换算为像素
 */
const layoutSchema = withFallback(
  z.object({
    side: withFallback(z.enum(["left", "right"]), DEFAULT_LAYOUT.side),
    variant: withFallback(z.enum(["inset", "sidebar"]), "inset"),
    collapsible: withFallback(z.enum(["icon", "offcanvas"]), DEFAULT_LAYOUT.collapsible),
    menuDisplay: withFallback(z.enum(["text", "icon-text"]), DEFAULT_LAYOUT.menuDisplay),
    shellLayout: withFallback(z.enum(["docked", "floating"]), DEFAULT_LAYOUT.shellLayout),
    width: withFallback(
      z.number().transform((value) => clamp(value, 14, 22)),
      DEFAULT_LAYOUT.width,
    ),
    floatingGap: withFallback(
      z.number().transform((value) => clamp(value, 0.5, 2)),
      DEFAULT_LAYOUT.floatingGap,
    ),
    open: withFallback(z.boolean(), DEFAULT_LAYOUT.open),
    contentWidth: withFallback(z.enum(["fluid", "boxed"]), DEFAULT_LAYOUT.contentWidth),
    headerHeight: withFallback(z.enum(["standard", "compact"]), DEFAULT_LAYOUT.headerHeight),
    contentPadding: withFallback(
      z.union([
        z.literal("none").transform(() => 8),
        z.literal("wide").transform(() => 24),
        z.number().transform((value) => clamp(value, 8, 32)),
      ]),
      DEFAULT_LAYOUT.contentPadding,
    ),
    headerStyle: withFallback(z.enum(["glass", "solid"]), DEFAULT_LAYOUT.headerStyle),
    stickyHeader: withFallback(z.boolean(), DEFAULT_LAYOUT.stickyHeader),
  }),
  LAYOUT_FALLBACK,
);

/**
 * 校验并补全任意来源的布局配置
 *
 * @param value - 待校验值
 *
 * @returns 完整的布局配置
 */
export const normalizeLayout = (value: unknown): LayoutConfig => layoutSchema.parse(value);

const persisted = persistedStore<LayoutConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeLayout,
  pick: [
    "side",
    "variant",
    "collapsible",
    "menuDisplay",
    "shellLayout",
    "width",
    "floatingGap",
    "open",
    "contentWidth",
    "headerHeight",
    "contentPadding",
    "headerStyle",
    "stickyHeader",
  ],
});

/**
 * 布局 store：驱动侧边栏与内容区布局
 */
export const useLayoutStore = defineStore(
  "layout",
  () => {
    const stored = persisted.read();

    const side = ref<SidebarSide>(stored.side);
    const variant = ref<SidebarVariant>(stored.variant);
    const collapsible = ref<SidebarCollapsible>(stored.collapsible);
    const menuDisplay = ref<MenuDisplay>(stored.menuDisplay);
    const shellLayout = ref<ShellLayout>(stored.shellLayout);
    const width = ref<number>(stored.width);
    const floatingGap = ref<number>(stored.floatingGap);
    const open = ref<boolean>(stored.open);
    const contentWidth = ref<ContentWidth>(stored.contentWidth);
    const headerHeight = ref<HeaderHeight>(stored.headerHeight);
    const contentPadding = ref<number>(stored.contentPadding);
    const headerStyle = ref<HeaderStyle>(stored.headerStyle);
    const stickyHeader = ref<boolean>(stored.stickyHeader);

    /**
     * 汇总当前配置
     *
     * @returns 完整的布局配置
     */
    const snapshot = (): LayoutConfig => ({
      side: side.value,
      variant: variant.value,
      collapsible: collapsible.value,
      menuDisplay: menuDisplay.value,
      shellLayout: shellLayout.value,
      width: width.value,
      floatingGap: floatingGap.value,
      open: open.value,
      contentWidth: contentWidth.value,
      headerHeight: headerHeight.value,
      contentPadding: contentPadding.value,
      headerStyle: headerStyle.value,
      stickyHeader: stickyHeader.value,
    });

    /**
     * 用外部配置覆盖当前状态
     *
     * @param config - 待应用的配置
     */
    const applyConfig = (config: LayoutConfig): void => {
      side.value = config.side;
      variant.value = config.variant;
      collapsible.value = config.collapsible;
      menuDisplay.value = config.menuDisplay;
      shellLayout.value = config.shellLayout;
      width.value = config.width;
      floatingGap.value = config.floatingGap;
      open.value = config.open;
      contentWidth.value = config.contentWidth;
      headerHeight.value = config.headerHeight;
      contentPadding.value = config.contentPadding;
      headerStyle.value = config.headerStyle;
      stickyHeader.value = config.stickyHeader;
    };

    persisted.sync(snapshot, applyConfig);

    const setSide = (next: SidebarSide): void => {
      side.value = next;
    };

    const setVariant = (next: SidebarVariant): void => {
      if (next !== "floating") variant.value = next;
    };

    const setCollapsible = (next: SidebarCollapsible): void => {
      collapsible.value = next;
    };

    /**
     * 设置侧栏菜单项的显示方式
     *
     * @param next - 文本或图标 + 文本
     */
    const setMenuDisplay = (next: MenuDisplay): void => {
      menuDisplay.value = next;
    };

    /**
     * 设置外壳布局
     *
     * @param next - 贴边或整体浮动
     */
    const setShellLayout = (next: ShellLayout): void => {
      shellLayout.value = next;
      if (next !== "floating" && variant.value === "floating") variant.value = DEFAULT_LAYOUT.variant;
    };

    /**
     * 设置展开宽度
     *
     * @param next - 宽度（rem，14–22）
     */
    const setWidth = (next: number): void => {
      width.value = clamp(next, 14, 22);
    };

    /**
     * 设置 Float 布局的间隙
     *
     * @param next - 间距（rem，0.5–2）
     */
    const setFloatingGap = (next: number): void => {
      floatingGap.value = clamp(next, 0.5, 2);
    };

    /**
     * 设置展开状态
     *
     * @param next - 是否展开
     */
    const setOpen = (next: boolean): void => {
      open.value = next;
    };

    const setContentWidth = (next: ContentWidth): void => {
      contentWidth.value = next;
    };

    const setHeaderHeight = (next: HeaderHeight): void => {
      headerHeight.value = next;
    };

    const setContentPadding = (next: number): void => {
      contentPadding.value = clamp(next, 8, 32);
    };

    const setHeaderStyle = (next: HeaderStyle): void => {
      headerStyle.value = next;
    };

    const setStickyHeader = (next: boolean): void => {
      stickyHeader.value = next;
    };

    /**
     * 导入配置：非法字段会被补全为默认值
     *
     * @param config - 任意来源的配置
     */
    const importConfig = (config: unknown): void => {
      applyConfig(normalizeLayout(config));
    };

    /**
     * 恢复默认布局
     */
    const resetLayout = (): void => {
      applyConfig({ ...DEFAULT_LAYOUT });
    };

    return {
      side,
      variant,
      collapsible,
      menuDisplay,
      shellLayout,
      width,
      floatingGap,
      open,
      contentWidth,
      headerHeight,
      contentPadding,
      headerStyle,
      stickyHeader,
      snapshot,
      setSide,
      setVariant,
      setCollapsible,
      setMenuDisplay,
      setShellLayout,
      setWidth,
      setFloatingGap,
      setOpen,
      setContentWidth,
      setHeaderHeight,
      setContentPadding,
      setHeaderStyle,
      setStickyHeader,
      importConfig,
      resetLayout,
    };
  },
  {
    persist: persisted.persist,
  },
);

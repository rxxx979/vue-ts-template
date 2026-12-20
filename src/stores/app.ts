import { defineStore } from "pinia";
import { ref } from "vue";
import { z } from "zod";

import { APP_NAME } from "@/lib/env";
import { persistedStore } from "@/lib/storage/persist";
import { withFallback } from "@/lib/validation";

/**
 * 应用级配置：品牌信息与界面区块可见性
 */
export interface AppConfig {
  /**
   * 应用显示名（品牌块、页脚、首页与文档标题）
   */
  readonly appName: string;
  /**
   * 品牌副标题（留空则隐藏）
   */
  readonly appTagline: string;
  /**
   * 是否显示顶栏面包屑
   */
  readonly showBreadcrumb: boolean;
  /**
   * 是否显示页面标题
   */
  readonly showPageHeader: boolean;
  /**
   * 是否显示页面标签栏
   */
  readonly showTabs: boolean;
  /**
   * 是否显示页面页脚
   */
  readonly showFooter: boolean;
  /**
   * 是否显示侧边栏底部用户块
   */
  readonly showSidebarFooter: boolean;
}

/**
 * 持久化键
 */
const STORAGE_KEY = "app";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 1;

/**
 * 应用名最大长度
 */
const APP_NAME_MAX_LENGTH = 40;

/**
 * 副标题最大长度
 */
const APP_TAGLINE_MAX_LENGTH = 60;

/**
 * 默认应用配置
 */
export const DEFAULT_APP: AppConfig = {
  appName: APP_NAME,
  appTagline: "管理后台",
  showBreadcrumb: true,
  showPageHeader: true,
  showTabs: true,
  showFooter: true,
  showSidebarFooter: true,
};

/**
 * 字段级校验：单个字段损坏不影响其它已保存设置
 */
const appConfigSchema = withFallback(
  z.object({
    appName: withFallback(
      z
        .string()
        .refine((value) => value.trim().length > 0)
        .transform((value) => value.slice(0, APP_NAME_MAX_LENGTH)),
      DEFAULT_APP.appName,
    ),
    appTagline: withFallback(
      z.string().transform((value) => value.slice(0, APP_TAGLINE_MAX_LENGTH)),
      DEFAULT_APP.appTagline,
    ),
    showBreadcrumb: withFallback(z.boolean(), DEFAULT_APP.showBreadcrumb),
    showPageHeader: withFallback(z.boolean(), DEFAULT_APP.showPageHeader),
    showTabs: withFallback(z.boolean(), DEFAULT_APP.showTabs),
    showFooter: withFallback(z.boolean(), DEFAULT_APP.showFooter),
    showSidebarFooter: withFallback(z.boolean(), DEFAULT_APP.showSidebarFooter),
  }),
  DEFAULT_APP,
);

/**
 * 校验并补全任意来源的应用配置
 *
 * @param value - 待校验值
 *
 * @returns 完整的应用配置
 */
export const normalizeApp = (value: unknown): AppConfig => appConfigSchema.parse(value);

const persisted = persistedStore<AppConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeApp,
  pick: ["appName", "appTagline", "showBreadcrumb", "showPageHeader", "showTabs", "showFooter", "showSidebarFooter"],
});

/**
 * 应用配置 store：品牌与界面可见性
 */
export const useAppStore = defineStore(
  "app",
  () => {
    const stored = persisted.read();

    const appName = ref<string>(stored.appName);
    const appTagline = ref<string>(stored.appTagline);
    const showBreadcrumb = ref<boolean>(stored.showBreadcrumb);
    const showPageHeader = ref<boolean>(stored.showPageHeader);
    const showTabs = ref<boolean>(stored.showTabs);
    const showFooter = ref<boolean>(stored.showFooter);
    const showSidebarFooter = ref<boolean>(stored.showSidebarFooter);

    /**
     * 汇总当前配置
     *
     * @returns 完整的应用配置
     */
    const snapshot = (): AppConfig => ({
      appName: appName.value,
      appTagline: appTagline.value,
      showBreadcrumb: showBreadcrumb.value,
      showPageHeader: showPageHeader.value,
      showTabs: showTabs.value,
      showFooter: showFooter.value,
      showSidebarFooter: showSidebarFooter.value,
    });

    /**
     * 用外部配置覆盖当前状态
     *
     * @param config - 待应用的配置
     */
    const applyConfig = (config: AppConfig): void => {
      appName.value = config.appName;
      appTagline.value = config.appTagline;
      showBreadcrumb.value = config.showBreadcrumb;
      showPageHeader.value = config.showPageHeader;
      showTabs.value = config.showTabs;
      showFooter.value = config.showFooter;
      showSidebarFooter.value = config.showSidebarFooter;
    };

    persisted.sync(snapshot, applyConfig);

    /**
     * 设置应用名
     *
     * @param next - 应用名（最长 40 字符）
     */
    const setAppName = (next: string): void => {
      appName.value = next.slice(0, APP_NAME_MAX_LENGTH);
    };

    /**
     * 设置品牌副标题
     *
     * @param next - 副标题（最长 60 字符）
     */
    const setAppTagline = (next: string): void => {
      appTagline.value = next.slice(0, APP_TAGLINE_MAX_LENGTH);
    };

    /**
     * 设置是否显示面包屑
     *
     * @param next - 是否显示
     */
    const setShowBreadcrumb = (next: boolean): void => {
      showBreadcrumb.value = next;
    };

    /**
     * 设置是否显示页面标题
     *
     * @param next - 是否显示
     */
    const setShowPageHeader = (next: boolean): void => {
      showPageHeader.value = next;
    };

    /**
     * 设置是否显示标签栏
     *
     * @param next - 是否显示
     */
    const setShowTabs = (next: boolean): void => {
      showTabs.value = next;
    };

    /**
     * 设置是否显示页脚
     *
     * @param next - 是否显示
     */
    const setShowFooter = (next: boolean): void => {
      showFooter.value = next;
    };

    /**
     * 设置是否显示侧边栏底部块
     *
     * @param next - 是否显示
     */
    const setShowSidebarFooter = (next: boolean): void => {
      showSidebarFooter.value = next;
    };

    /**
     * 导入配置：非法字段会被补全为默认值
     *
     * @param config - 任意来源的配置
     */
    const importConfig = (config: unknown): void => {
      applyConfig(normalizeApp(config));
    };

    /**
     * 恢复默认应用配置
     */
    const resetApp = (): void => {
      applyConfig({ ...DEFAULT_APP });
    };

    return {
      appName,
      appTagline,
      showBreadcrumb,
      showPageHeader,
      showTabs,
      setShowTabs,
      showFooter,
      showSidebarFooter,
      snapshot,
      setAppName,
      setAppTagline,
      setShowBreadcrumb,
      setShowPageHeader,
      setShowFooter,
      setShowSidebarFooter,
      importConfig,
      resetApp,
    };
  },
  {
    persist: persisted.persist,
  },
);

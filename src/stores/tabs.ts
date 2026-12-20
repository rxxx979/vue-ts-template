import { defineStore } from "pinia";
import { ref } from "vue";
import { z } from "zod";

import { createSerializer } from "@/lib/storage/serializer";
import { withFallback } from "@/lib/validation";

/**
 * 标签页默认路径
 */
const HOME_PATH = "/";

/**
 * 最多同时打开的标签数
 */
const MAX_TABS = 10;

/**
 * 计算标签所需的最小路由结构
 */
interface TabRoute {
  /**
   * 完整路径
   */
  readonly path: string;
  /**
   * 路由元信息
   */
  readonly meta: {
    /**
     * 标签标题
     */
    readonly title?: unknown;
    /**
     * 是否允许作为标签
     */
    readonly tab?: unknown;
  };
  /**
   * 路由名称，作为标题缺省值
   */
  readonly name?: unknown;
}

/**
 * 一个标签页
 */
export interface TabItem {
  /**
   * 路由完整路径，作为唯一标识
   */
  readonly path: string;
  /**
   * 标签标题
   */
  title: string;
  /**
   * 是否固定（固定标签不可关闭）
   */
  affix: boolean;
  /**
   * 最近访问时间，用于超出上限时淘汰
   */
  lastVisited: number;
}

/**
 * 创建首页固定标签
 *
 * @returns 首页标签
 */
const homeTab = (): TabItem => ({
  path: HOME_PATH,
  title: "首页",
  affix: true,
  lastVisited: Date.now(),
});

/**
 * 持久化只信任 path；标题和访问时间在恢复时重建
 */
const persistedTabSchema = z.object({ path: z.string() });

/**
 * 丢弃非法条目并补入首页；整体结构损坏时回到仅首页
 */
const tabsStateSchema = withFallback(
  z
    .object({
      tabs: z.array(z.unknown()).transform((items) =>
        items.flatMap((item) => {
          const parsed = persistedTabSchema.safeParse(item);
          return parsed.success
            ? [{ path: parsed.data.path, title: "", affix: parsed.data.path === HOME_PATH, lastVisited: Date.now() }]
            : [];
        }),
      ),
    })
    .transform(({ tabs }) => {
      const restored = [...tabs];
      if (!restored.some((tab) => tab.path === HOME_PATH)) restored.unshift(homeTab());
      return { tabs: restored.slice(0, MAX_TABS) };
    }),
  { tabs: [homeTab()] },
);

/**
 * 校验并补全持久化状态
 *
 * @param value - 任意来源的数据
 *
 * @returns 合法的标签状态
 */
const normalize = (value: unknown): Record<string, unknown> => tabsStateSchema.parse(value);

/**
 * 标签页 store：管理打开的标签、当前路径和刷新计数，只在当前会话内持久化路径
 */
export const useTabsStore = defineStore(
  "tabs",
  () => {
    const tabs = ref<TabItem[]>([homeTab()]);
    const activePath = ref<string>(HOME_PATH);
    const refreshingPath = ref<string | null>(null);

    /**
     * 刷新计数器，用于强制重建缓存
     */
    const refreshVersions = ref<Record<string, number>>({});

    /**
     * 浏览器前进/后退或导航后同步激活标签
     *
     * @param path - 当前路径
     */
    const setActive = (path: string): void => {
      activePath.value = path;
      const tab = tabs.value.find((item) => item.path === path);
      if (tab !== undefined) tab.lastVisited = Date.now();
    };

    /**
     * 打开或更新一个标签
     *
     * @param route - 当前路由
     */
    const addTab = (route: TabRoute): void => {
      if (route.meta.tab === false) return;

      const fallbackTitle = typeof route.name === "string" && route.name !== "" ? route.name : "未命名页面";
      const title = typeof route.meta.title === "string" && route.meta.title !== "" ? route.meta.title : fallbackTitle;
      const existing = tabs.value.find((item) => item.path === route.path);

      if (existing !== undefined) {
        existing.title = title;
        existing.lastVisited = Date.now();
        setActive(route.path);
        return;
      }

      tabs.value.push({ path: route.path, title, affix: route.path === HOME_PATH, lastVisited: Date.now() });

      // 超出上限时淘汰最久未访问的非固定标签
      while (tabs.value.length > MAX_TABS) {
        const candidates = tabs.value.filter((item) => !item.affix && item.path !== route.path);
        if (candidates.length === 0) break;
        let oldest = candidates[0];
        for (const item of candidates) {
          if (item.lastVisited < oldest.lastVisited) oldest = item;
        }
        tabs.value = tabs.value.filter((item) => item.path !== oldest.path);
        setActive(route.path);
      }

      setActive(route.path);
    };

    /**
     * 启动时按路由重新解析标签标题
     *
     * @param resolve - 由路径解析路由信息的函数
     */
    const syncTitles = (resolve: (path: string) => { readonly title?: unknown; readonly name?: unknown }): void => {
      for (const tab of tabs.value) {
        const info = resolve(tab.path);
        if (typeof info.title === "string" && info.title !== "") {
          tab.title = info.title;
          continue;
        }
        if (typeof info.name === "string" && info.name !== "") {
          tab.title = info.name;
          continue;
        }
        if (tab.title === "") tab.title = "未命名页面";
      }
    };

    /**
     * 关闭标签，并给出下一个应激活的路径
     *
     * @param path - 标签路径
     *
     * @returns 关闭后应激活的路径；不可关闭时返回 null
     */
    const closeTab = (path: string): string | null => {
      const tab = tabs.value.find((item) => item.path === path);
      if (tab === undefined || tab.affix) return null;

      const index = tabs.value.findIndex((item) => item.path === path);
      tabs.value = tabs.value.filter((item) => item.path !== path);

      if (activePath.value !== path) return activePath.value;

      const neighbors: Array<TabItem | undefined> = [tabs.value.at(index), tabs.value.at(index - 1), tabs.value.at(0)];
      const next = neighbors.find((item) => item !== undefined);
      if (next === undefined) return null;
      activePath.value = next.path;
      return next.path;
    };

    /**
     * 关闭除指定标签外的其他标签
     *
     * @param path - 保留的标签路径
     */
    const closeOthers = (path: string): void => {
      tabs.value = tabs.value.filter((item) => item.affix || item.path === path);
      activePath.value = path;
    };

    /**
     * 关闭全部可关闭标签
     */
    const closeAll = (): void => {
      tabs.value = tabs.value.filter((item) => item.affix);
      const first = tabs.value.at(0);
      if (first !== undefined) activePath.value = first.path;
    };

    /**
     * 拖拽过程中实时调整标签顺序
     *
     * @param fromPath - 被拖动的标签
     * @param toPath - 悬停的标签
     * @param position - 插入到目标之前或之后
     */
    const reorderTab = (fromPath: string, toPath: string, position: "before" | "after"): void => {
      if (fromPath === toPath) return;
      const source = tabs.value.find((item) => item.path === fromPath);
      if (source === undefined || source.affix) return;

      const currentFrom = tabs.value.findIndex((item) => item.path === fromPath);
      const currentTo = tabs.value.findIndex((item) => item.path === toPath);
      if (currentFrom === -1 || currentTo === -1) return;
      // 已经处于目标位置时不再移动，避免拖动时来回抖动
      if (position === "before" && currentFrom === currentTo - 1) return;
      if (position === "after" && currentFrom === currentTo + 1) return;

      const list = [...tabs.value];
      const fromIndex = list.findIndex((item) => item.path === fromPath);
      const [moved] = list.splice(fromIndex, 1);

      const targetIndex = list.findIndex((item) => item.path === toPath);
      if (targetIndex === -1) return;
      const insertIndex = position === "after" ? targetIndex + 1 : targetIndex;
      list.splice(Math.max(insertIndex, 1), 0, moved);
      tabs.value = list;
    };

    /**
     * 请求刷新指定标签的页面状态
     *
     * @param path - 标签路径
     */
    const refresh = (path: string): void => {
      refreshingPath.value = path;
      refreshVersions.value[path] = (refreshVersions.value[path] ?? 0) + 1;
    };

    /**
     * 结束刷新态，允许重新缓存
     */
    const finishRefresh = (): void => {
      refreshingPath.value = null;
    };

    /**
     * 取页面的缓存版本号
     *
     * @param path - 标签路径
     *
     * @returns 版本号
     */
    const versionOf = (path: string): number => refreshVersions.value[path] ?? 0;

    return {
      tabs,
      activePath,
      refreshingPath,
      addTab,
      setActive,
      closeTab,
      closeOthers,
      closeAll,
      reorderTab,
      syncTitles,
      refresh,
      finishRefresh,
      versionOf,
    };
  },
  {
    persist: {
      key: "tabs",
      storage: sessionStorage,
      pick: ["tabs"],
      serializer: createSerializer(1, normalize),
    },
  },
);

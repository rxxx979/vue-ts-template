import { z } from "zod";

import { routes } from "./routes";

import type { Handler, RouteItem } from "./routes";

/**
 * 导航项：从路由表投影出的纯展示数据
 */
export interface NavigationEntry {
  /**
   * 完整路径
   */
  readonly path: string;
  /**
   * 菜单名
   */
  readonly title: string;
  /**
   * 面包屑文案
   */
  readonly breadcrumb: string;
  /**
   * 菜单图标
   */
  readonly icon?: string;
  /**
   * 嵌套的菜单项
   */
  readonly children?: readonly NavigationEntry[];
}

/**
 * 导航分节：连续的无标签项归入同一个无标签节
 */
export interface NavigationSection {
  /**
   * 节标签（undefined 表示无标签节）
   */
  readonly label?: string;
  /**
   * 节图标（用于可展开的导航组）
   */
  readonly icon?: string;
  /**
   * 节内导航项
   */
  readonly items: readonly NavigationEntry[];
}

/**
 * 构造分节时使用的可变结构
 */
interface MutableSection {
  label?: string;
  icon?: string;
  items: NavigationEntry[];
}

/**
 * 规范化路径，避免拼接出 `//` 或末尾斜杠
 *
 * @param path - 原始路径
 *
 * @returns 规范化后的路径
 */
const normalizePath = (path: string): string => {
  const normalized = path.replaceAll(/\/+/g, "/");
  return normalized === "/" ? normalized : normalized.replace(/\/$/, "");
};

/**
 * 拼接父子路径
 *
 * @param parentPath - 父路径
 * @param path - 子路径
 *
 * @returns 拼接后的路径
 */
const joinPath = (parentPath: string, path: string): string => {
  if (path.startsWith("/")) return path;
  if (path === "") return parentPath === "" ? "/" : parentPath;
  return `${parentPath}/${path}`;
};

/**
 * 路由 meta 的导航字段；任一字段类型不符时，整条 meta 不会被当作导航项
 */
const handlerSchema = z.object({
  title: z.string().optional(),
  breadcrumb: z.string().optional(),
  icon: z.string().optional(),
  navGroup: z.boolean().optional(),
  fluid: z.boolean().optional(),
  tab: z.boolean().optional(),
});

/**
 * 判断路由 meta 是否为导航元信息
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isHandler = (value: unknown): value is Handler => {
  const parsed = handlerSchema.safeParse(value);
  return (
    parsed.success
    && (parsed.data.title !== undefined || parsed.data.breadcrumb !== undefined || parsed.data.icon !== undefined)
  );
};

/**
 * 路由表 → 扁平导航项
 *
 * 只保留同时具备 title 与 breadcrumb 的路由；子路由继承父路径。
 *
 * @param items - 路由表
 *
 * @returns 有序导航项
 */
export const toNavigation = (items: readonly RouteItem[]): NavigationEntry[] => {
  const entries: NavigationEntry[] = [];

  /**
   * 递归遍历路由树
   *
   * @param current - 当前层路由
   * @param parentPath - 父级完整路径
   */
  const walk = (current: readonly RouteItem[], parentPath: string): void => {
    for (const route of current) {
      const fullPath = normalizePath(joinPath(parentPath, route.path));
      const handler = isHandler(route.meta) ? route.meta : undefined;
      const { title, breadcrumb, icon } = handler ?? {};

      if (handler?.navGroup !== true && title !== undefined && breadcrumb !== undefined) {
        entries.push({ path: fullPath, title, breadcrumb, icon });
      }

      if (route.children !== undefined && route.children.length > 0) {
        walk(route.children, fullPath);
      }
    }
  };

  walk(items, "");
  return entries;
};

/**
 * 路由表 → 带分节的导航
 *
 * `meta.navGroup` 的路由作为节标签，其子路由作为节内菜单项。
 *
 * @param items - 路由表
 *
 * @returns 可渲染的导航分节
 */
export const toNavigationSections = (items: readonly RouteItem[]): NavigationSection[] => {
  const sections: MutableSection[] = [];

  /**
   * 追加导航项：无标签节内合并，否则新开一节
   *
   * @param entry - 导航项
   * @param section - 指定的目标节
   */
  const addEntry = (entry: NavigationEntry, section?: MutableSection): void => {
    if (section !== undefined) {
      section.items.push(entry);
      return;
    }

    const last = sections.at(-1);
    if (last !== undefined && last.label === undefined) {
      last.items.push(entry);
      return;
    }

    sections.push({ items: [entry] });
  };

  /**
   * 递归收集当前路由下的菜单项，并保留父子关系
   *
   * @param current - 当前层路由
   * @param parentPath - 父级完整路径
   *
   * @returns 当前层的菜单项
   */
  const collectChildren = (current: readonly RouteItem[], parentPath: string): NavigationEntry[] => {
    const entries: NavigationEntry[] = [];

    for (const route of current) {
      const fullPath = normalizePath(joinPath(parentPath, route.path));
      const handler = isHandler(route.meta) ? route.meta : undefined;

      if (handler?.navGroup === true) {
        entries.push(...collectChildren(route.children ?? [], fullPath));
        continue;
      }

      if (handler?.title !== undefined && handler.breadcrumb !== undefined) {
        const entry: NavigationEntry = {
          path: fullPath,
          title: handler.title,
          breadcrumb: handler.breadcrumb,
          icon: handler.icon,
        };
        const children = collectChildren(route.children ?? [], fullPath);
        entries.push(children.length > 0 ? { ...entry, children } : entry);
        continue;
      }

      entries.push(...collectChildren(route.children ?? [], fullPath));
    }

    return entries;
  };

  /**
   * 递归遍历路由树
   *
   * @param current - 当前层路由
   * @param parentPath - 父级完整路径
   * @param section - 当前所属的带标签节
   */
  const walk = (current: readonly RouteItem[], parentPath: string, section?: MutableSection): void => {
    for (const route of current) {
      const fullPath = normalizePath(joinPath(parentPath, route.path));
      const handler = isHandler(route.meta) ? route.meta : undefined;

      if (handler?.navGroup === true && handler.title !== undefined) {
        const nextSection: MutableSection = { label: handler.title, icon: handler.icon, items: [] };
        sections.push(nextSection);
        walk(route.children ?? [], fullPath, nextSection);
        continue;
      }

      if (handler?.title !== undefined && handler.breadcrumb !== undefined) {
        const entry: NavigationEntry = {
          path: fullPath,
          title: handler.title,
          breadcrumb: handler.breadcrumb,
          icon: handler.icon,
        };
        const children = collectChildren(route.children ?? [], fullPath);
        addEntry(children.length > 0 ? { ...entry, children } : entry, section);
        continue;
      }

      if (route.children !== undefined && route.children.length > 0) {
        walk(route.children, fullPath, section);
      }
    }
  };

  walk(items, "");
  return sections;
};

/**
 * 应用导航项（路由表静态，模块加载时计算一次）
 */
export const navigation: readonly NavigationEntry[] = toNavigation(routes);

/**
 * 侧边栏分节导航
 */
export const navigationSections: readonly NavigationSection[] = toNavigationSections(routes);

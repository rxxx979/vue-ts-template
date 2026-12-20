import type { RouteRecordRaw } from "vue-router";

/**
 * 路由元信息：驱动侧边栏菜单与面包屑
 */
export interface Handler {
  /**
   * 菜单名
   */
  readonly title?: string;
  /**
   * 面包屑文案（缺省时该层级不出现在面包屑中）
   */
  readonly breadcrumb?: string;
  /**
   * 菜单图标
   */
  readonly icon?: string;
  /**
   * True 时该路由渲染为菜单分组标签节
   */
  readonly navGroup?: boolean;
  /**
   * True 时内容区忽略 boxed 最大宽度
   */
  readonly fluid?: boolean;
  /**
   * False 时不进入标签栏
   */
  readonly tab?: boolean;
}

/**
 * 路由项：带业务元信息的路由记录
 */
export type RouteItem = RouteRecordRaw & {
  meta?: Handler;
  children?: RouteItem[];
};

/**
 * 路由表：驱动导航投影与页面渲染（组件动态导入，避免与导航模块形成循环依赖）
 */
export const routes: readonly RouteItem[] = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/pages/Login.vue"),
    meta: { tab: false },
  },
  {
    path: "/",
    component: () => import("@/components/layout/Layout.vue"),
    children: [
      {
        path: "",
        name: "Home",
        component: () => import("@/pages/Home.vue"),
        meta: {
          title: "首页",
          breadcrumb: "首页",
          icon: "i-lucide-house",
        },
      },
      {
        path: "components",
        meta: {
          title: "组件",
          breadcrumb: "组件",
          icon: "i-lucide-component",
          navGroup: true,
        },
        children: [
          {
            path: "",
            name: "ComponentsIndex",
            component: () => import("@/pages/components/Index.vue"),
            meta: {
              title: "概览",
              breadcrumb: "概览",
              icon: "i-lucide-layout-grid",
            },
          },
          {
            path: "buttons",
            meta: {
              title: "按钮",
              breadcrumb: "按钮",
              icon: "i-lucide-mouse-pointer-click",
            },
            children: [
              {
                path: "",
                name: "ComponentButtons",
                component: () => import("@/pages/components/Buttons.vue"),
              },
              {
                path: "icons",
                name: "ComponentButtonIcons",
                component: () => import("@/pages/components/ButtonIcons.vue"),
                meta: {
                  title: "图标按钮",
                  breadcrumb: "图标按钮",
                  icon: "i-lucide-shapes",
                },
              },
            ],
          },
          {
            path: "forms",
            name: "ComponentForms",
            component: () => import("@/pages/components/Forms.vue"),
            meta: {
              title: "表单",
              breadcrumb: "表单",
              icon: "i-lucide-form-input",
            },
          },
        ],
      },
      {
        path: ":pathMatch(.*)*",
        name: "NotFound",
        component: () => import("@/pages/NotFound.vue"),
        meta: {
          breadcrumb: "页面未找到",
          tab: false,
        },
      },
    ],
  },
];

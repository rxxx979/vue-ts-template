<script setup lang="ts">
import UNavigationMenu from "@nuxt/ui/components/NavigationMenu.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";

import { navigationSections } from "@/router/navigation";
import { useLayoutStore } from "@/stores/layout";

import NavGroupMenu from "./NavGroupMenu.vue";

import type { NavigationEntry } from "@/router/navigation";

/**
 * UNavigationMenu 使用的菜单项
 */
interface NavItem {
  readonly label: string;
  readonly icon?: string;
  readonly to?: string;
  readonly active?: boolean;
  readonly class?: string;
  readonly defaultOpen?: boolean;
  readonly children?: NavItem[];
  readonly "aria-label"?: string;
}

const { collapsed = false } = defineProps<{
  /**
   * 侧边栏是否处于图标折叠状态
   */
  collapsed?: boolean;
}>();

const route = useRoute();
const layout = useLayoutStore();
// 折叠时始终显示图标；展开时按菜单显示偏好决定
const iconsVisible = computed(() => collapsed || layout.menuDisplay !== "text");

/**
 * 把导航投影转换为 UNavigationMenu 的菜单项，并按当前路由标记激活态
 *
 * @param entry - 导航投影项
 *
 * @returns UNavigationMenu 菜单项
 */
const toNavItem = (entry: NavigationEntry): NavItem => {
  const children = entry.children?.map(toNavItem);
  return {
    label: entry.title,
    ...(iconsVisible.value && entry.icon ? { icon: entry.icon } : {}),
    to: entry.path,
    active: route.path === entry.path,
    ...(route.path === entry.path ? { class: "rounded-md bg-primary/10 text-primary" } : {}),
    "aria-label": entry.title,
    ...(children?.length ? { defaultOpen: true, children } : {}),
  };
};

/**
 * 关闭由分组项打开的下拉菜单
 */
const closeGroupMenu = (): void => {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
};

/**
 * 按分组 label 包装菜单；没有 label 的组保持平铺
 */
const sections = computed<Array<{ readonly items: NavItem[] }>>(() =>
  navigationSections.map((section) => {
    const items: NavItem[] = section.items.map(toNavItem);

    if (section.label !== undefined && items.length > 0) {
      return {
        items: [
          {
            label: section.label,
            icon: iconsVisible.value ? section.icon : undefined,
            "aria-label": section.label,
            defaultOpen: true,
            children: items,
          },
        ],
      };
    }

    return { items };
  }),
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-for="(section, index) in sections" :key="index">
      <UNavigationMenu
        :key="layout.menuDisplay"
        :items="section.items"
        orientation="vertical"
        :collapsed="collapsed"
        tooltip
        popover
        highlight
        :ui="{ link: 'p-1.5 overflow-hidden after:hidden' }"
      >
        <template #item-content="slotProps">
          <NavGroupMenu :content="slotProps" @navigate="closeGroupMenu" />
        </template>
      </UNavigationMenu>
    </div>
  </div>
</template>

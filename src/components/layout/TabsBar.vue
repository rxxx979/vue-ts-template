<script setup lang="ts">
import type { ContextMenuItem } from "@nuxt/ui/components/ContextMenu.vue";

import UButton from "@nuxt/ui/components/Button.vue";
import UContextMenu from "@nuxt/ui/components/ContextMenu.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useTabsStore } from "@/stores/tabs";

const route = useRoute();
const router = useRouter();
const tabsStore = useTabsStore();

const scroller = ref<HTMLElement | null>(null);
const dragging = ref<string | null>(null);
const menuTargetPath = ref<string | null>(null);

const tabs = computed(() => tabsStore.tabs);

const menuTab = computed(
  () =>
    tabs.value.find((tab) => tab.path === menuTargetPath.value)
    ?? tabs.value.find((tab) => tab.path === route.path)
    ?? null,
);

tabsStore.syncTitles((path) => {
  const resolved = router.resolve(path);
  return { title: resolved.meta.title, name: resolved.name };
});

/**
 * 激活标签
 *
 * @param path - 标签路径
 */
const activate = (path: string): void => {
  tabsStore.setActive(path);
  if (path !== route.path) void router.push(path);
};

/**
 * 关闭标签，并在必要时切换到相邻标签
 *
 * @param path - 标签路径
 */
const close = (path: string): void => {
  const wasActive = route.path === path;
  const next = tabsStore.closeTab(path);
  if (next !== null && wasActive && next !== route.path) void router.push(next);
};

/**
 * 刷新标签对应页面
 *
 * @param path - 标签路径
 */
const refresh = async (path: string): Promise<void> => {
  if (path !== route.path) await router.push(path);
  tabsStore.refresh(path);
};

/**
 * 关闭其他标签
 *
 * @param path - 保留的标签
 */
const closeOthers = (path: string): void => {
  tabsStore.closeOthers(path);
  if (route.path !== path) void router.push(path);
};

/**
 * 关闭当前标签某一侧的标签
 *
 * @param path - 作为基准的标签路径
 * @param side - 关闭左侧或右侧
 */
const closeSide = (path: string, side: "left" | "right"): void => {
  const index = tabs.value.findIndex((tab) => tab.path === path);
  if (index === -1) return;

  const sideTabs = side === "left" ? tabs.value.slice(0, index) : tabs.value.slice(index + 1);
  for (const tab of sideTabs.filter((item) => !item.affix)) {
    tabsStore.closeTab(tab.path);
  }

  if (tabsStore.activePath !== route.path) void router.push(tabsStore.activePath);
};

/**
 * 关闭全部可关闭标签
 */
const closeAllTabs = (): void => {
  tabsStore.closeAll();
  if (tabsStore.activePath !== route.path) void router.push(tabsStore.activePath);
};

/**
 * 记录右键点击的标签，并让空白处回落到当前标签
 *
 * @param event - 右键菜单事件
 */
const onTabsContextMenu = (event: MouseEvent): void => {
  const target = event.target;
  const tab = target instanceof Element ? target.closest<HTMLElement>("[data-tab][data-path]") : null;
  menuTargetPath.value = tab?.dataset.path ?? route.path;
};

const menuItems = computed<ContextMenuItem[]>(() => {
  const tab = menuTab.value;
  if (tab === null) return [];

  const index = tabs.value.findIndex((item) => item.path === tab.path);
  const closable = tabs.value.filter((item) => !item.affix);
  const hasLeftClosable = tabs.value.slice(0, index).some((item) => !item.affix);
  const hasRightClosable = tabs.value.slice(index + 1).some((item) => !item.affix);

  return [
    { label: "刷新", icon: "i-lucide-refresh-cw", onSelect: (): void => void refresh(tab.path) },
    { type: "separator" },
    { label: "关闭", icon: "i-lucide-x", disabled: tab.affix, onSelect: (): void => close(tab.path) },
    {
      label: "关闭其他",
      icon: "i-lucide-list-x",
      disabled: !closable.some((item) => item.path !== tab.path),
      onSelect: (): void => closeOthers(tab.path),
    },
    {
      label: "关闭左侧",
      icon: "i-lucide-arrow-left-to-line",
      disabled: !hasLeftClosable,
      onSelect: (): void => closeSide(tab.path, "left"),
    },
    {
      label: "关闭右侧",
      icon: "i-lucide-arrow-right-to-line",
      disabled: !hasRightClosable,
      onSelect: (): void => closeSide(tab.path, "right"),
    },
    { type: "separator" },
    {
      label: "关闭全部",
      icon: "i-lucide-circle-x",
      disabled: closable.length === 0,
      onSelect: closeAllTabs,
    },
  ];
});

/**
 * 在标签栏空白处放下：移动到末尾
 */
const onBarDrop = (): void => {
  const from = dragging.value;
  dragging.value = null;
  if (from === null) return;
  const last = tabs.value.at(-1);
  if (last === undefined || last.path === from) return;
  tabsStore.reorderTab(from, last.path, "after");
};

/**
 * 拖动经过标签时实时排挤换位
 *
 * @param event - 拖拽事件
 * @param targetPath - 悬停的标签路径
 */
const onDragEnter = (event: DragEvent, targetPath: string): void => {
  if (dragging.value === null || dragging.value === targetPath) return;
  const element = event.currentTarget;
  if (!(element instanceof HTMLElement)) return;
  const rect = element.getBoundingClientRect();
  const position = event.clientX > rect.left + rect.width / 2 ? "after" : "before";
  tabsStore.reorderTab(dragging.value, targetPath, position);
};

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    scroller.value?.querySelector<HTMLElement>('[data-tab][data-active="true"]')?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  },
);
</script>

<template>
  <div
    class="bg-default flex h-11 shrink-0 items-center gap-1.5 border-b border-default pe-2"
    data-tabs-bar
    @dragover.prevent
    @drop.prevent="onBarDrop"
  >
    <UContextMenu :items="menuItems">
      <div
        ref="scroller"
        class="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto"
        @contextmenu.capture="onTabsContextMenu"
      >
        <TransitionGroup name="tab-move" tag="div" role="tablist" class="flex items-center gap-1 py-1.5 ps-1.5">
          <div
            v-for="tab in tabs"
            :key="tab.path"
            data-tab
            :data-path="tab.path"
            :data-active="tab.path === route.path"
            role="tab"
            :aria-selected="tab.path === route.path"
            tabindex="0"
            :draggable="true"
            :class="[
              'group relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg text-[13px] leading-5 font-medium text-muted transition-[background-color,color,opacity,scale] duration-150 select-none hover:bg-elevated/70 hover:text-highlighted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary active:scale-95 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:hover:bg-primary/15 data-[active=true]:hover:text-primary',
              tab.affix ? 'px-3' : 'ps-3 pe-1.5',
              dragging === tab.path ? 'opacity-40' : '',
            ]"
            @click="activate(tab.path)"
            @keydown.enter.prevent="activate(tab.path)"
            @keydown.space.prevent="activate(tab.path)"
            @dragstart="dragging = tab.path"
            @dragenter.prevent="onDragEnter($event, tab.path)"
            @dragover.prevent
            @drop.prevent.stop="dragging = null"
            @dragend="dragging = null"
          >
            <UIcon v-if="tab.affix" name="i-lucide-house" class="size-3.5 shrink-0" aria-hidden="true" />
            <span class="max-w-40 truncate">{{ tab.title }}</span>
            <button
              v-if="!tab.affix"
              type="button"
              :class="[
                'flex size-5 shrink-0 items-center justify-center rounded-md transition-[background-color,color,opacity] duration-150 hover:bg-default/80 hover:text-highlighted focus-visible:outline-2 focus-visible:outline-primary',
                tab.path === route.path
                  ? 'opacity-80'
                  : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 max-sm:opacity-100',
              ]"
              :aria-label="`关闭 ${tab.title}`"
              @click.stop="close(tab.path)"
            >
              <UIcon name="i-lucide-x" class="size-3" />
            </button>
          </div>
        </TransitionGroup>
      </div>
    </UContextMenu>

    <span class="bg-elevated h-4 w-px shrink-0" aria-hidden="true" />
    <div class="flex shrink-0 items-center gap-0.5">
      <UButton
        icon="i-lucide-refresh-cw"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        aria-label="刷新当前标签"
        title="刷新当前"
        @click="refresh(route.path)"
      />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        aria-label="关闭其他标签"
        title="关闭其他"
        :disabled="tabs.length <= 1"
        @click="closeOthers(route.path)"
      />
    </div>
  </div>
</template>

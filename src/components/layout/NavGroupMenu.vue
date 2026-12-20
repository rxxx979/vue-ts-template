<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
import UTree from "@nuxt/ui/components/Tree.vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import { z } from "zod";

/**
 * UTree 使用的分组项
 */
interface GroupTreeItem {
  readonly label: string;
  readonly icon?: string;
  readonly to?: string;
  readonly children?: GroupTreeItem[];
  readonly defaultExpanded?: boolean;
  readonly ui?: { readonly link?: string };
}

const { content } = defineProps<{
  readonly content: unknown;
}>();

const emit = defineEmits<{
  navigate: [];
}>();

const router = useRouter();

const TREE_UI = {
  root: "space-y-0.5",
  listWithChildren: "bg-elevated/40 ms-2 mt-1 space-y-0.5 rounded-md border-0 p-1",
  link: "cursor-pointer h-8 rounded-md px-2 gap-2",
  linkLeadingIcon: "size-4",
  linkTrailing: "ms-auto",
  linkTrailingIcon: "size-3.5",
};

/**
 * 导航菜单 slot 透传的原始项：只取树渲染和激活态所需字段
 */
interface RawGroupTreeItem {
  readonly label: string;
  readonly icon?: string;
  readonly to?: string;
  readonly active?: boolean;
  readonly children?: RawGroupTreeItem[];
}

/**
 * 递归校验树项；未知字段会被丢弃
 */
const rawGroupTreeItemSchema: z.ZodType<RawGroupTreeItem> = z.lazy(() =>
  z.object({
    label: z.string(),
    icon: z.string().optional(),
    to: z.string().optional(),
    active: z.boolean().optional(),
    children: z.array(rawGroupTreeItemSchema).optional(),
  }),
);

/**
 * 分组菜单内容：顶层 label 可选，children 必须是合法树项
 */
const groupContentSchema = z.object({
  item: z.object({
    label: z.string().optional(),
    children: z.array(rawGroupTreeItemSchema),
  }),
});

/**
 * 把已校验的原始项转换为 UTree 节点，并标记激活态
 *
 * @param value - 已校验的原始树项
 *
 * @returns UTree 节点
 */
const toTreeItem = (value: RawGroupTreeItem): GroupTreeItem => {
  const children = value.children?.map(toTreeItem) ?? [];

  return {
    label: value.label,
    icon: value.icon,
    to: value.to,
    ...(children.length > 0 ? { children, defaultExpanded: true } : {}),
    ...(value.active === true ? { ui: { link: "before:bg-primary/10 font-medium text-primary" } } : {}),
  };
};

const group = computed(() => {
  // 内容结构不合法时整组菜单不渲染
  const parsed = groupContentSchema.safeParse(content);
  if (!parsed.success) return null;

  return {
    label: parsed.data.item.label ?? "",
    children: parsed.data.item.children.map(toTreeItem),
  };
});

/**
 * 行选择：进入对应页面；点击行不自动切换展开状态
 *
 * @param event - Tree 的 select 事件
 * @param item - 被点击的树项
 */
const onSelect = (event: Event, item: unknown): void => {
  event.preventDefault();
  const parsed = rawGroupTreeItemSchema.safeParse(item);
  if (!parsed.success || parsed.data.to === undefined) return;
  void router.push(parsed.data.to);
  emit("navigate");
};

/**
 * 行点击默认只导航；只有点击箭头（或用左右方向键）才切换展开状态
 *
 * @param event - Tree 的 toggle 事件
 */
const onToggle = (event: Event): void => {
  if (!(event instanceof CustomEvent)) return;
  const detail: unknown = event.detail;
  if (typeof detail !== "object" || detail === null || !("originalEvent" in detail)) return;
  const originalEvent = detail.originalEvent;
  if (originalEvent instanceof Event && originalEvent.type === "click") event.preventDefault();
};
</script>

<template>
  <div v-if="group" class="w-44 p-1.5">
    <p v-if="group.label" class="text-muted px-2 pt-1 pb-1.5 text-xs font-medium">{{ group.label }}</p>
    <UTree
      :items="group.children"
      :as="{ link: 'div' }"
      size="md"
      :ui="TREE_UI"
      :on-select="onSelect"
      :on-toggle="onToggle"
    >
      <template #item-trailing="{ item, expanded, handleToggle }">
        <button
          v-if="item.children?.length"
          type="button"
          tabindex="-1"
          class="text-muted hover:bg-elevated hover:text-highlighted inline-flex size-6 shrink-0 items-center justify-center rounded-md transition-colors"
          :aria-label="`${expanded ? '收起' : '展开'}${item.label}`"
          :aria-expanded="expanded"
          @click.stop="handleToggle()"
          @keydown.stop
        >
          <UIcon
            name="i-lucide-chevron-down"
            class="size-3.5 transition-transform"
            :class="expanded ? 'rotate-180' : ''"
          />
        </button>
      </template>
    </UTree>
  </div>
</template>

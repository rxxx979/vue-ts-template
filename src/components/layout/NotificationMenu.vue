<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UPopover from "@nuxt/ui/components/Popover.vue";
import { useLocalStorage } from "@vueuse/core";
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";

/**
 * 通知条目
 */
interface NotificationItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly time: string;
  readonly icon: string;
  readonly to: string;
}

// 预留的通知数据；目前为空，模板会显示空状态
const NOTIFICATIONS: readonly NotificationItem[] = [];

const open = ref(false);
// 已读 ID 保存在 localStorage；仅为示例通知交互
const readIds = useLocalStorage<string[]>("notifications-read", []);
// 未读数量由当前通知列表与已读 IDs 计算
const unreadCount = computed(() => NOTIFICATIONS.filter((item) => !readIds.value.includes(item.id)).length);

/**
 * 判断通知是否已读
 *
 * @param id - 通知 ID
 *
 * @returns 是否已读
 */
const isRead = (id: string): boolean => readIds.value.includes(id);

/**
 * 标记单条通知已读并关闭通知面板
 *
 * @param id - 通知 ID
 */
const markRead = (id: string): void => {
  if (!isRead(id)) readIds.value = [...readIds.value, id];
  open.value = false;
};

/**
 * 把当前通知全部标记为已读
 */
const markAllRead = (): void => {
  readIds.value = NOTIFICATIONS.map((item) => item.id);
};
</script>

<template>
  <UPopover v-model:open="open" :content="{ align: 'end', side: 'bottom', sideOffset: 8 }" :ui="{ content: 'p-0' }">
    <UButton
      icon="i-lucide-bell"
      color="neutral"
      variant="ghost"
      square
      class="relative"
      :aria-label="unreadCount > 0 ? `通知中心，${unreadCount} 条未读` : '通知中心'"
      :title="unreadCount > 0 ? `${unreadCount} 条未读通知` : '通知中心'"
    >
      <template #trailing>
        <span
          v-if="unreadCount > 0"
          class="bg-error text-inverted ring-default absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-semibold ring-2"
          aria-hidden="true"
        >
          {{ unreadCount }}
        </span>
      </template>
    </UButton>

    <template #content>
      <div class="w-80 max-w-[calc(100vw-2rem)]">
        <div class="border-default flex items-center justify-between gap-3 border-b px-3 py-2.5">
          <p class="text-highlighted text-sm font-semibold">通知</p>
          <UButton
            v-if="unreadCount > 0"
            label="全部已读"
            size="xs"
            color="neutral"
            variant="ghost"
            @click="markAllRead"
          />
        </div>

        <ul v-if="NOTIFICATIONS.length > 0" class="divide-default max-h-96 divide-y overflow-y-auto">
          <li v-for="item in NOTIFICATIONS" :key="item.id">
            <RouterLink
              :to="item.to"
              class="hover:bg-elevated/60 flex gap-3 px-3 py-3 transition-colors"
              @click="markRead(item.id)"
            >
              <span class="bg-elevated text-muted flex size-8 shrink-0 items-center justify-center rounded-full">
                <UIcon :name="item.icon" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-start gap-2">
                  <span class="text-highlighted text-sm font-medium">{{ item.title }}</span>
                  <span
                    v-if="!isRead(item.id)"
                    class="bg-primary mt-1.5 size-1.5 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  <span v-if="!isRead(item.id)" class="sr-only">未读</span>
                </span>
                <span class="text-muted mt-0.5 block text-xs leading-5">{{ item.description }}</span>
                <span class="text-dimmed mt-1 block text-[11px]">{{ item.time }}</span>
              </span>
              <UIcon name="i-lucide-chevron-right" class="text-dimmed mt-1 size-3.5 shrink-0" />
            </RouterLink>
          </li>
        </ul>
        <p v-else class="text-muted px-3 py-8 text-center text-sm">暂无通知</p>
      </div>
    </template>
  </UPopover>
</template>

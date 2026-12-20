<script setup lang="ts">
import UAvatar from "@nuxt/ui/components/Avatar.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UDropdownMenu from "@nuxt/ui/components/DropdownMenu.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UTooltip from "@nuxt/ui/components/Tooltip.vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useColorMode } from "@/composables/use-color-mode";
import { useAppearanceStore } from "@/stores/appearance";
import { useAuthStore } from "@/stores/auth";

import type { ColorModePreference } from "@/composables/use-color-mode";

const { collapsed = false } = defineProps<{
  /**
   * 是否仅显示头像图标（侧边栏折叠时）
   */
  collapsed?: boolean;
}>();

const colorMode = useColorMode();
const auth = useAuthStore();
const appearance = useAppearanceStore();
const route = useRoute();
const router = useRouter();

const options: ReadonlyArray<{
  readonly value: ColorModePreference;
  readonly label: string;
  readonly icon: string;
}> = [
  { value: "light", label: "浅色", icon: "i-lucide-sun" },
  { value: "dark", label: "深色", icon: "i-lucide-moon" },
  { value: "system", label: "跟随系统", icon: "i-lucide-monitor" },
];

/**
 * 未登录时提供登录入口；登录后展示邮箱与退出登录
 */
const items = computed(() => [
  auth.isAuthenticated
    ? [{ label: auth.user?.email ?? "", icon: "i-lucide-at-sign", disabled: true }]
    : [
        {
          label: "登录后同步账号设置",
          icon: "i-lucide-log-in",
          onSelect: (): void => {
            void router.push({ path: "/login", query: { redirect: route.fullPath } });
          },
        },
      ],
  [
    {
      label: "外观与布局…",
      icon: "i-lucide-sliders-horizontal",
      onSelect: (): void => {
        appearance.setPanelOpen(true);
      },
    },
  ],
  options.map((option) => ({
    label: option.label,
    icon: option.icon,
    onSelect: (): void => {
      colorMode.setPreference(option.value);
    },
  })),
  ...(auth.isAuthenticated
    ? [
        [
          {
            label: "退出登录",
            icon: "i-lucide-log-out",
            onSelect: (): void => {
              auth.logout();
            },
          },
        ],
      ]
    : []),
]);
</script>

<template>
  <div class="w-full">
    <UDropdownMenu :items="items" :content="{ align: 'start', side: 'top', sideOffset: 8 }">
      <UTooltip :text="'账户'" :disabled="!collapsed" :content="{ side: 'right' }">
        <UButton
          color="neutral"
          variant="ghost"
          :square="collapsed"
          block
          class="h-12 rounded-none"
          :class="collapsed ? 'justify-center' : 'justify-start px-4'"
          aria-label="账户"
        >
          <template #leading>
            <UAvatar
              v-if="auth.isAuthenticated"
              :text="auth.user?.name.charAt(0).toUpperCase() ?? ''"
              size="2xs"
              color="primary"
            />
            <UAvatar v-else icon="i-lucide-user" size="2xs" color="neutral" />
          </template>
          <span v-if="!collapsed">{{ auth.isAuthenticated ? (auth.user?.name ?? "已登录") : "未登录" }}</span>
          <template v-if="!collapsed" #trailing>
            <UIcon name="i-lucide-chevrons-up-down" class="text-muted ms-auto size-4" />
          </template>
        </UButton>
      </UTooltip>
    </UDropdownMenu>
  </div>
</template>

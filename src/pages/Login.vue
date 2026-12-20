<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UForm from "@nuxt/ui/components/Form.vue";
import UFormField from "@nuxt/ui/components/FormField.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import { computed, onMounted, reactive, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { z } from "zod";

import { useAppStore } from "@/stores/app";
import { useAuthStore } from "@/stores/auth";

const app = useAppStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

/**
 * 登录校验：邮箱先 trim，再交给 Zod 的顶层 email 格式校验
 */
const loginSchema = z.object({
  email: z.string().trim().min(1, "请输入邮箱").pipe(z.email("请输入有效邮箱")),
  password: z.string().min(6, "密码至少 6 位"),
});

type LoginInput = z.infer<typeof loginSchema>;

const state = reactive<LoginInput>({
  email: "",
  password: "",
});

const showPassword = ref(false);

/**
 * 登录后的回跳地址：只允许站内路径，拒绝协议相对地址和登录页本身
 */
const redirectPath = computed<string>(() => {
  const value = route.query.redirect;
  const target = Array.isArray(value) ? value[0] : value;
  if (typeof target !== "string" || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/login")) {
    return "/";
  }
  return target;
});

/**
 * 校验通过后写入本地演示账号，并回到进入登录页前的页面
 *
 * @param event - UForm 提交事件，data 为已校验的表单值
 */
const onSubmit = (event: { data: LoginInput }): void => {
  auth.login(event.data.email);
  void router.replace(redirectPath.value);
};

onMounted(() => {
  // 已登录时不再停留在登录页
  if (auth.isAuthenticated) void router.replace(redirectPath.value);
});
</script>

<template>
  <div class="flex min-h-svh items-center justify-center p-4 sm:p-6">
    <div
      class="bg-default border-default grid w-full max-w-5xl overflow-hidden rounded-2xl border shadow-xl lg:min-h-135 lg:grid-cols-[1.05fr_1fr]"
    >
      <aside class="bg-primary text-inverted relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <div class="relative z-10 flex items-center gap-3">
          <span
            class="flex size-10 items-center justify-center rounded-lg border border-current/25 bg-current/10"
            aria-hidden="true"
          >
            <UIcon name="i-lucide-layout-grid" class="size-6" />
          </span>
          <span class="text-base font-semibold">{{ app.appName }}</span>
        </div>

        <div class="relative z-10">
          <p class="text-4xl leading-tight font-semibold tracking-tight">{{ app.appTagline }}</p>
          <p class="mt-3 text-base opacity-75">{{ app.appName }}</p>
        </div>

        <div
          class="pointer-events-none absolute -right-16 -bottom-24 grid grid-cols-2 gap-5 opacity-15"
          aria-hidden="true"
        >
          <span class="size-32 rounded-3xl bg-current" />
          <span class="size-32 rounded-3xl bg-current" />
          <span class="size-32 rounded-3xl bg-current" />
          <span class="size-32 rounded-3xl bg-current" />
        </div>
      </aside>

      <main class="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
        <div class="mx-auto flex w-full max-w-md flex-col">
          <div class="mb-6 flex justify-center lg:hidden">
            <RouterLink to="/" class="inline-flex items-center gap-3" :aria-label="app.appName">
              <span class="bg-primary text-inverted flex size-10 items-center justify-center rounded-xl">
                <UIcon name="i-lucide-layout-grid" class="size-5" />
              </span>
              <span class="text-left">
                <span class="text-highlighted block text-base font-semibold">{{ app.appName }}</span>
                <span class="text-muted block text-xs">{{ app.appTagline }}</span>
              </span>
            </RouterLink>
          </div>

          <h1 class="text-highlighted text-2xl font-semibold">登录</h1>

          <UForm :schema="loginSchema" :state="state" class="mt-7 flex flex-col gap-5" @submit="onSubmit">
            <UFormField label="邮箱" name="email" required>
              <UInput
                v-model="state.email"
                class="w-full"
                type="email"
                icon="i-lucide-mail"
                size="lg"
                autocomplete="email"
                autofocus
              />
            </UFormField>

            <UFormField label="密码" name="password" required>
              <UInput
                v-model="state.password"
                class="w-full"
                :type="showPassword ? 'text' : 'password'"
                icon="i-lucide-lock"
                size="lg"
                autocomplete="current-password"
              >
                <template #trailing>
                  <UButton
                    type="button"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    square
                    :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                    :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </UInput>
            </UFormField>

            <UButton type="submit" block size="lg" icon="i-lucide-log-in" label="登录" />
          </UForm>

          <p class="text-muted mt-6 text-center text-sm">演示登录：任意有效邮箱和 6 位以上密码</p>

          <div class="mt-6 text-center">
            <RouterLink
              to="/"
              class="text-muted hover:text-highlighted inline-flex items-center gap-1.5 text-sm transition-colors"
            >
              <UIcon name="i-lucide-arrow-left" class="size-3.5" />
              返回首页
            </RouterLink>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

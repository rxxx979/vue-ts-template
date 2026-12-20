import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { z } from "zod";

import { persistedStore } from "@/lib/storage/persist";
import { withFallback } from "@/lib/validation";

/**
 * 登录用户
 */
export interface AuthUser {
  readonly name: string;
  readonly email: string;
}

/**
 * 登录状态配置
 */
interface AuthConfig {
  readonly user: AuthUser | null;
}

/**
 * 持久化键
 */
const STORAGE_KEY = "auth";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 1;

/**
 * 持久化用户只接受非空的显示名和邮箱；损坏数据按未登录处理
 */
const userSchema = z.object({
  name: z.string().refine((value) => value.trim().length > 0),
  email: z.string().refine((value) => value.trim().length > 0),
});

const authSchema = withFallback(
  z.object({
    user: withFallback(userSchema.nullable(), null),
  }),
  { user: null },
);

/**
 * 校验登录状态配置
 *
 * @param value - 任意来源的配置
 *
 * @returns 完整的登录状态
 */
const normalizeAuth = (value: unknown): AuthConfig => authSchema.parse(value);

const persisted = persistedStore<AuthConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeAuth,
  pick: ["user"],
});

/**
 * 本地演示登录状态
 */
export const useAuthStore = defineStore(
  "auth",
  () => {
    const stored = persisted.read();
    const user = ref<AuthUser | null>(stored.user);
    const isAuthenticated = computed<boolean>(() => user.value !== null);

    const snapshot = (): AuthConfig => ({ user: user.value });

    /**
     * 应用外部登录状态
     *
     * @param config - 登录状态
     */
    const applyConfig = (config: AuthConfig): void => {
      user.value = config.user;
    };

    persisted.sync(snapshot, applyConfig);

    /**
     * 用邮箱登录本地演示账号
     *
     * 演示账号不保存密码，显示名取邮箱 @ 前的部分
     *
     * @param email - 已校验的邮箱
     */
    const login = (email: string): void => {
      const normalized = email.trim().toLowerCase();
      user.value = {
        name: normalized.split("@")[0] || normalized,
        email: normalized,
      };
    };

    /**
     * 退出登录
     */
    const logout = (): void => {
      user.value = null;
    };

    return {
      user,
      isAuthenticated,
      login,
      logout,
      snapshot,
    };
  },
  {
    persist: persisted.persist,
  },
);

import type { PersistenceOptions } from "pinia-plugin-persistedstate";

import { createSerializer, readPersistedState } from "@/lib/storage/serializer";
import { onStorageChange, readStorage } from "@/lib/storage/storage";

/**
 * 判断是否为非 null 对象（收窄为 Record 类型）
 *
 * @param value - 待判断值
 *
 * @returns 是否为非 null 对象
 */
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/**
 * 持久化配置 store 的选项
 */
export interface PersistedStoreOptions<T> {
  /**
   * LocalStorage 键
   */
  readonly key: string;
  /**
   * 持久化结构版本；不匹配时回退默认值
   */
  readonly version: number;
  /**
   * 校验并补全任意来源的配置
   */
  readonly normalize: (value: unknown) => T;
  /**
   * 需要持久化的字段
   */
  readonly pick: readonly string[];
}

/**
 * 持久化配置 store 的公共助手
 */
export interface PersistedStore<T> {
  /**
   * 读取初始配置：校验版本并补全默认值
   */
  readonly read: () => T;
  /**
   * 与其它标签页同步：内容一致时跳过，避免互相回写
   */
  readonly sync: (snapshot: () => T, applyConfig: (config: T) => void) => void;
  /**
   * Pinia persist 配置
   */
  readonly persist: PersistenceOptions;
}

/**
 * 创建持久化配置 store 的公共助手
 *
 * Theme / layout / app 三个 store 共享同一套持久化骨架，这里收敛其中 逐字重复的三部分：初始读取、跨标签页同步与 persist 配置； 字段状态与 setter 仍留在各 store 内。
 *
 * @param options - 持久化选项
 *
 * @returns 初始读取、跨标签页同步与 persist 配置助手
 */
export const persistedStore = <T>(options: PersistedStoreOptions<T>): PersistedStore<T> => {
  const read = (): T => options.normalize(readPersistedState(readStorage(options.key), options.version));

  const sync = (snapshot: () => T, applyConfig: (config: T) => void): void => {
    onStorageChange(options.key, (raw) => {
      const next = options.normalize(readPersistedState(raw, options.version));
      if (JSON.stringify(next) === JSON.stringify(snapshot())) return;
      applyConfig(next);
    });
  };

  const persist: PersistenceOptions = {
    key: options.key,
    storage: localStorage,
    pick: [...options.pick],
    // normalize 返回各 store 的配置对象；泛型 T 无法静态证明索引签名，经类型守卫收窄
    serializer: createSerializer(options.version, (value) => {
      const filled = options.normalize(value);
      return isRecord(filled) ? { ...filled } : {};
    }),
  };

  return { read, sync, persist };
};

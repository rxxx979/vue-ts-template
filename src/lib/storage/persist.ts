import type { PersistenceOptions } from "pinia-plugin-persistedstate";

import { createSerializer } from "@/lib/storage/serializer";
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
 * 取出持久化包装里的 state 字段
 *
 * @param value - LocalStorage 中的原始数据
 *
 * @returns 持久化配置候选值
 */
export const unwrapPersisted = (value: unknown): unknown => {
  if (typeof value !== "object" || value === null) return value;
  if (!("state" in value)) return value;
  return value.state;
};

/**
 * 持久化配置 store 的选项
 */
export interface PersistedStoreOptions<T> {
  /**
   * LocalStorage 键
   */
  readonly key: string;
  /**
   * 持久化结构版本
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
   * 读取初始配置：解包旧结构并校验补全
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
  const read = (): T => options.normalize(unwrapPersisted(readStorage(options.key)));

  const sync = (snapshot: () => T, applyConfig: (config: T) => void): void => {
    onStorageChange(options.key, (raw) => {
      const next = options.normalize(unwrapPersisted(raw));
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

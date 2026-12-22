import type { Serializer } from "pinia-plugin-persistedstate";

/**
 * 读取当前版本的持久化 state
 *
 * 只接受 `{ state, version }` 结构；缺失或版本不匹配时返回 undefined，让 store 回退默认值。
 *
 * @param value - 已解析的持久化数据
 * @param version - 当前存储结构版本
 *
 * @returns 持久化 state 或 undefined
 */
export const readPersistedState = (value: unknown, version: number): unknown => {
  if (typeof value !== "object" || value === null) return undefined;
  if (!("state" in value) || !("version" in value)) return undefined;
  if (value.version !== version) return undefined;
  return value.state;
};

/**
 * 创建带版本号的持久化序列化器
 *
 * 存储格式固定为 `{ state, version }`。
 *
 * @param version - 当前存储结构版本
 * @param normalize - 把任意来源的数据补全为合法状态
 *
 * @returns 供 pinia 持久化插件使用的序列化器
 */
export const createSerializer = (
  version: number,
  normalize: (value: unknown) => Record<string, unknown>,
): Serializer => ({
  serialize: (data): string => JSON.stringify({ state: data, version }),
  deserialize: (raw): Record<string, unknown> => {
    const parsed: unknown = JSON.parse(raw);
    return normalize(readPersistedState(parsed, version));
  },
});

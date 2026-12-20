import type { Serializer } from "pinia-plugin-persistedstate";

/**
 * 创建带版本号的持久化序列化器
 *
 * 存储格式固定为 `{ state, version }`，反序列化时先取出 `state`， 再交给各 store 的校验函数补全，兼容旧版本数据。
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
    const payload = typeof parsed === "object" && parsed !== null && "state" in parsed ? parsed.state : parsed;
    return normalize(payload);
  },
});

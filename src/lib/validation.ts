import { z } from "zod";

/**
 * #rrggbb 十六进制颜色
 */
export const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "颜色必须是 #rrggbb 格式");

/**
 * 校验失败时回落到默认值
 *
 * 使用 preprocess 显式回退，避免 `schema.catch()` 被 oxlint 误判为 Promise 链。
 *
 * @param schema - 字段校验器
 * @param fallback - 校验失败时的默认值
 *
 * @returns 带回落逻辑的校验器
 */
export const withFallback = <Schema extends z.ZodType>(
  schema: Schema,
  fallback: z.output<Schema>,
): z.ZodType<z.output<Schema>> =>
  z.preprocess((value) => {
    const result = schema.safeParse(value);
    return result.success ? result.data : fallback;
  }, schema) as z.ZodType<z.output<Schema>>;

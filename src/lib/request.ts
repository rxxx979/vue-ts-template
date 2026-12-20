import type { AfterResponseHook, KyInstance } from "ky";

import ky from "ky";
import { z } from "zod";

import { API_BASE_URI } from "@/lib/env";

/**
 * 业务错误
 */
export class ApiError extends Error {
  readonly code: number;

  constructor(message: string, code: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

/**
 * 业务成功码，按后端约定修改
 */
const SUCCESS_CODE = 0;

/**
 * 后端统一响应信封；非信封 JSON 原样交给调用方
 */
const envelopeSchema = z.object({
  code: z.number(),
  data: z.unknown(),
  message: z.string().optional(),
});

/**
 * 自动拆封统一信封响应
 *
 * @param state - 钩子上下文
 *
 * @returns 响应体替换为 data 的 Response；undefined 表示放行
 */
const unwrapEnvelope: AfterResponseHook = async (state) => {
  const { response } = state;
  if (!response.ok) return undefined;
  const contentType = response.headers.get("content-type");
  if (contentType === null || !contentType.includes("application/json")) return undefined;

  let body: unknown;
  try {
    body = JSON.parse(await response.text());
  } catch {
    // 非法 JSON 放行，交给 .json() 报错
    return undefined;
  }
  const parsed = envelopeSchema.safeParse(body);
  if (!parsed.success) return undefined;

  const { code, data, message } = parsed.data;
  if (code !== SUCCESS_CODE) {
    throw new ApiError(message ?? "", code);
  }
  return Response.json(data, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
};

/**
 * 全局请求客户端
 *
 * - Url 为不以 / 开头的相对路径
 * - 信封自动拆封；业务失败抛 ApiError，非 2xx 抛 HTTPError
 */
export const client: KyInstance = ky.create({
  // 补尾斜杠，避免相对 url 替换掉基础路径的最后一段
  baseUrl: API_BASE_URI.endsWith("/") ? API_BASE_URI : `${API_BASE_URI}/`,
  timeout: 10_000,
  hooks: {
    afterResponse: [unwrapEnvelope],
  },
});

/**
 * URL 查询参数
 */
type QueryParams = Readonly<Record<string, string | number | boolean>>;

/**
 * 传输进度；percent 为 0–1，totalBytes 可能为 0
 */
export interface TransferProgress {
  readonly percent: number;
  readonly transferredBytes: number;
  readonly totalBytes: number;
}

/**
 * 下载结果
 */
export interface DownloadResult {
  blob: Blob;
  /**
   * 服务端未返回时为 undefined
   */
  filename: string | undefined;
}

/**
 * GET 请求
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 *
 * @returns 业务数据
 */
export const get = async <T = unknown>(url: string, params?: QueryParams): Promise<T> =>
  client.get<T>(url, { searchParams: params }).json();

/**
 * POST 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 业务数据
 */
export const post = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.post<T>(url, { json: body }).json();

/**
 * PUT 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 业务数据
 */
export const put = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.put<T>(url, { json: body }).json();

/**
 * PATCH 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 业务数据
 */
export const patch = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.patch<T>(url, { json: body }).json();

/**
 * DELETE 请求（delete 是保留字）
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 *
 * @returns 业务数据
 */
export const del = async <T = unknown>(url: string, params?: QueryParams): Promise<T> =>
  client.delete<T>(url, { searchParams: params }).json();

/**
 * 解析 Content-Disposition 文件名，优先 RFC 5987 的 filename*
 *
 * @param disposition - 响应头原始值
 *
 * @returns 文件名或 undefined
 */
const filenameFromDisposition = (disposition: string | null): string | undefined => {
  if (disposition === null) return undefined;
  const encoded = /filename\*=(?:utf-8'''?)?([^;]+)/i.exec(disposition)?.[1];
  if (encoded !== undefined) return decodeURIComponent(encoded.trim());
  return /filename=\s*"?([^";]+)"?/i.exec(disposition)?.[1]?.trim();
};

/**
 * 文件上传；进度走回调，可取消
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - FormData 请求体
 * @param onProgress - 上传进度回调
 * @param signal - 取消信号
 *
 * @returns 业务数据
 */
export const upload = async <T = unknown>(
  url: string,
  body: FormData,
  onProgress?: (progress: TransferProgress) => void,
  signal?: AbortSignal,
): Promise<T> => client.post<T>(url, { body, timeout: false, signal, onUploadProgress: onProgress }).json();

/**
 * 文件下载；进度走回调，可取消
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 * @param onProgress - 下载进度回调
 * @param signal - 取消信号
 *
 * @returns 文件 Blob 与文件名
 */
export const download = async (
  url: string,
  params?: QueryParams,
  onProgress?: (progress: TransferProgress) => void,
  signal?: AbortSignal,
): Promise<DownloadResult> => {
  const response = await client.get(url, {
    searchParams: params,
    timeout: false,
    signal,
    onDownloadProgress: onProgress,
  });
  return {
    blob: await response.blob(),
    filename: filenameFromDisposition(response.headers.get("content-disposition")),
  };
};

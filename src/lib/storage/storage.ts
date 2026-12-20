/**
 * LocalStorage 读写与跨标签页同步
 *
 * 统一处理存储不可用（隐私模式、配额耗尽）的情况，避免调用方重复 try/catch。
 */

/**
 * 读取并解析 JSON；解析失败或存储不可用时返回 null
 *
 * @param key - LocalStorage 键
 *
 * @returns 解析结果
 */
export const readStorage = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
};

/**
 * 序列化并写入 JSON；写入失败时静默忽略
 *
 * @param key - LocalStorage 键
 * @param value - 要写入的值
 */
export const writeStorage = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 存储不可写时保持内存状态，当前会话仍然生效
  }
};

/**
 * 监听其它标签页对指定键的修改
 *
 * @param key - 需要监听的 localStorage 键
 * @param onExternalChange - 其它标签页写入新值时的回调
 *
 * @returns 取消监听的函数
 */
export const onStorageChange = (key: string, onExternalChange: (value: unknown) => void): (() => void) => {
  const handleStorage = (event: StorageEvent): void => {
    if (event.key !== key || event.newValue === null) return;
    try {
      onExternalChange(JSON.parse(event.newValue) as unknown);
    } catch {
      // 忽略其它标签页写入的损坏数据
    }
  };

  globalThis.addEventListener("storage", handleStorage);
  return (): void => {
    globalThis.removeEventListener("storage", handleStorage);
  };
};

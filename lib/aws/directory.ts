import "server-only";
import { getBackendConfig } from "./config";
import { readAllRows } from "./paging.mjs";

export function readDirectory<T>(select: string, options: { order?: string; filters?: Record<string, string> } = {}) {
  const { url, key } = getBackendConfig();
  return readAllRows<T>({ backend: url, key, select, ...options });
}

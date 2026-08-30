/* eslint-disable @typescript-eslint/no-explicit-any */

/** Normalize Strapi v4/v5 REST responses into plain objects with numeric id. */
export function unwrap<T = any>(payload: unknown): T {
  if (payload == null) return payload as T;
  if (Array.isArray(payload)) return payload.map(unwrap) as T;
  if (typeof payload !== "object") return payload as T;

  const obj = payload as Record<string, unknown>;

  if ("data" in obj && ("meta" in obj || obj.data !== undefined)) {
    return unwrap(obj.data) as T;
  }

  if ("attributes" in obj && obj.attributes && typeof obj.attributes === "object") {
    const { id, documentId, attributes } = obj as {
      id?: number | string;
      documentId?: string;
      attributes: Record<string, unknown>;
    };
    const normalizedId =
      typeof id === "number"
        ? id
        : typeof id === "string" && /^\d+$/.test(id)
          ? Number(id)
          : documentId;
    return unwrap({ id: normalizedId, ...attributes }) as T;
  }

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key === "meta") continue;
    result[key] = unwrap(value);
  }
  return result as T;
}

export function unwrapList<T = any>(payload: unknown): T[] {
  const data = unwrap<unknown>(payload);
  if (Array.isArray(data)) return data as T[];
  if (data == null) return [];
  return [data as T];
}

export function getErrorMessage(error: unknown, fallback = "Request failed"): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const e = error as Record<string, unknown>;
    if (typeof e.message === "string") return e.message;
    if (e.error && typeof e.error === "object") {
      const inner = e.error as Record<string, unknown>;
      if (typeof inner.message === "string") return inner.message;
    }
  }
  return fallback;
}

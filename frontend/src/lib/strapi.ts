/* eslint-disable @typescript-eslint/no-explicit-any */

/** REST path / URL segment for a Strapi v5 entity (documentId preferred). */
export function entityRef(entity: {
  documentId?: string;
  id?: number | string;
} | null | undefined): string {
  if (!entity) return "";
  if (entity.documentId) return entity.documentId;
  if (entity.id != null) return String(entity.id);
  return "";
}

export function sameEntity(
  a?: { documentId?: string; id?: number | string } | null,
  b?: { documentId?: string; id?: number | string } | null,
): boolean {
  if (!a || !b) return false;
  if (a.documentId && b.documentId) return a.documentId === b.documentId;
  return a.id != null && b.id != null && String(a.id) === String(b.id);
}

/** Filter query for a relation keyed by course id or documentId. */
export function courseRelationFilter(courseId: number | string): string {
  const key = String(courseId);
  if (/^\d+$/.test(key)) return `filters[course][id][$eq]=${key}`;
  return `filters[course][documentId][$eq]=${encodeURIComponent(key)}`;
}

/** Normalize Strapi v4/v5 REST responses into plain objects. */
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
    const numericId =
      typeof id === "number"
        ? id
        : typeof id === "string" && /^\d+$/.test(id)
          ? Number(id)
          : undefined;
    return unwrap({
      ...(numericId !== undefined ? { id: numericId } : id != null ? { id } : {}),
      ...(documentId ? { documentId } : {}),
      ...attributes,
    }) as T;
  }

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key === "meta") continue;
    result[key] = unwrap(value);
  }

  // Blog schema uses `body`; UI historically expected `content`.
  if (typeof result.body === "string" && result.content == null) {
    result.content = result.body;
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

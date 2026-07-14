const SENSITIVE_FIELD_KEYS = new Set([
  "password",
  "current_password",
  "new_password",
  "refresh",
  "access",
]);

function fieldMessage(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return null;
}

export function extractApiMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  const data = (err as { response?: { data?: unknown } })?.response?.data;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") return obj.detail;
    if (Array.isArray(obj.non_field_errors) && typeof obj.non_field_errors[0] === "string") {
      return obj.non_field_errors[0];
    }
    for (const [key, value] of Object.entries(obj)) {
      if (SENSITIVE_FIELD_KEYS.has(key)) continue;
      const message = fieldMessage(value);
      if (message) return message;
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

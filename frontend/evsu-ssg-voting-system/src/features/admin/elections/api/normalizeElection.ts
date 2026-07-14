import type { Election } from "./electionsApi";

/** DRF may return camelCase or snake_case depending on serializer/version. */
export function normalizeElection(raw: Record<string, unknown>): Election {
  return {
    id: Number(raw.id),
    title: String(raw.title ?? ""),
    description: raw.description as string | undefined,
    startDate: (raw.startDate ?? raw.start_time ?? "") as string,
    endDate: (raw.endDate ?? raw.end_time ?? "") as string,
    createdBy: String(raw.createdBy ?? raw.created_by ?? ""),
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
    isActivated: Boolean(raw.isActivated ?? raw.is_activated),
    isBackground: Boolean(raw.isBackground ?? raw.is_background),
  };
}

export function isElectionActivated(e: Election): boolean {
  return Boolean(e.isActivated);
}

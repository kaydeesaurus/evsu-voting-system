import { apiClient } from "../../../../api/client";

export interface Voter {
  id: number;
  username: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  email: string;
  role: string;
  program: string | null;
  college: string | null;
  is_active: boolean;
}

export interface VoterListParams {
  search?: string;
  program_confirmed?: "true" | "false" | "";
  active_only?: "true" | "false";
}

const baseURL = "/auth/users/";

export const votersApi = {
  list: async (params?: VoterListParams): Promise<Voter[]> => {
    const res = await apiClient.get<Voter[]>(baseURL, {
      params: {
        search: params?.search?.trim() || undefined,
        program_confirmed: params?.program_confirmed || undefined,
        active_only: params?.active_only ?? "true",
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  /** @deprecated Use list({ search }) — kept for callers that still use search() */
  search: async (query: string): Promise<Voter[]> => {
    return votersApi.list({ search: query });
  },
};

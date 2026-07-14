import { apiClient } from "../../../../api/client";

export interface Party {
  id: number;
  name: string;
  election: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

const baseURL = "/party/";

export const partyApi = {
  getAll: async (
    page = 1,
    pageSize = 10,
    filters?: {
      search?: string;
      election_id?: number | null;
    }
  ): Promise<{ results: Party[]; total: number }> => {
    const res = await apiClient.get(baseURL, {
      params: {
        page,
        page_size: pageSize,
        search: filters?.search,
        election_id: filters?.election_id,
      },
    });
    return res.data;
  },

  create: async (data: Partial<Party>): Promise<Party> => {
    const res = await apiClient.post(baseURL, data);
    return res.data;
  },

  update: async (id: number, data: Partial<Party>): Promise<Party> => {
    const res = await apiClient.patch(`${baseURL}${id}/`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${baseURL}${id}/`);
  },
};
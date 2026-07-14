import { apiClient } from "../../../../api/client";

export interface Position {
  id: number;
  name: string;
  scope: "program" | "college" | "general";
  program?: number | null;
  college?: number | null;
  program_id?: number | null;
  college_id?: number | null;
  created_at?: string;
  updated_at?: string;
}

const baseURL = "/position/";

export const positionApi = {
  // Get all
  getAll: async (
    page = 1,
    pageSize = 10,
    filters?: {
      search?: string;
    }
  ): Promise<{ results: Position[]; total: number }> => {
    const res = await apiClient.get(baseURL, {
      params: {
        page,
        page_size: pageSize,
        search: filters?.search,
      },
    });
    return res.data;
  },

  // Create
  create: async (data: Partial<Position>): Promise<Position> => {
    const res = await apiClient.post(baseURL, data);
    return res.data;
  },

  retrieve: async (id: number): Promise<Position> => {
    const res = await apiClient.get(`${baseURL}${id}/`);
    return res.data;
  },

  // Update
  update: async (id: number, data: Partial<Position>): Promise<Position> => {
    const res = await apiClient.patch(`${baseURL}${id}/`, data);
    return res.data;
  },

  // Delete
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${baseURL}${id}/`);
  },
};
// collegesApi.ts
import { apiClient } from "../../../../api/client";

export interface College {
  id: number;
  name: string;
}

const baseURL = "auth/colleges/";

export const collegesApi = {
  getAll: async (): Promise<College[]> => {
    const res = await apiClient.get(baseURL);
    return res.data;
  },
};
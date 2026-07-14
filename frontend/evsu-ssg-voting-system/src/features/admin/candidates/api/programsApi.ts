// programsApi.ts
import { apiClient } from "../../../../api/client";

export interface Program {
  id: number;
  name: string;
  college: number;
  college_name?: string;
}

const baseURL = "auth/programs/";

export const programsApi = {
  getAll: async (): Promise<Program[]> => {
    const res = await apiClient.get(baseURL);
    return res.data;
  },
};
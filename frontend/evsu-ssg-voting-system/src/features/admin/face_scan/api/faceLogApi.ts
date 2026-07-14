import { apiClient } from "../../../../api/client";

export interface FaceLogRow {
  id: number;
  voter_username: string;
  success: boolean;
  confidence_score: number | null;
  distance: number | null;
  ip_address: string | null;
  note: string;
  created_at: string;
}

export const faceLogApi = {
  getAll: async (params?: { success?: string }): Promise<{
    results: FaceLogRow[];
    total: number;
  }> => {
    const res = await apiClient.get("/face/logs/", { params });
    return res.data;
  },

  resetVoter: async (userId: number): Promise<{ message: string }> => {
    const res = await apiClient.post("/face/admin/reset/", { user_id: userId });
    return res.data;
  },
};

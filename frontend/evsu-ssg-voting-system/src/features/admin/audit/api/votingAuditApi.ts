import { apiClient } from "../../../../api/client";

export interface VotingAuditRow {
  id: number;
  voter_username: string;
  election_title: string | null;
  action: string;
  success: boolean;
  message: string;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const votingAuditApi = {
  getAll: async (filters?: {
    election_id?: number;
    action?: string;
    success?: string;
  }): Promise<{ results: VotingAuditRow[]; total: number }> => {
    const res = await apiClient.get("/audit/voting/", { params: filters });
    return res.data;
  },
};

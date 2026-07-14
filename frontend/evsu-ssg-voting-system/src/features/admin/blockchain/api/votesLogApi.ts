import { apiClient } from "../../../../api/client";

export interface VoteLogRow {
  id: number;
  voter_username: string;
  candidate_name: string;
  position_name: string;
  election_title: string;
  vote_hash: string;
  blockchain_tx_hash: string;
  blockchain_block_number: number | null;
  blockchain_status: string;
  created_at: string;
}

export const votesLogApi = {
  getAll: async (params?: {
    election_id?: number;
    blockchain_status?: string;
  }): Promise<{ results: VoteLogRow[]; total: number }> => {
    const res = await apiClient.get("/votes/", { params });
    return res.data;
  },
};

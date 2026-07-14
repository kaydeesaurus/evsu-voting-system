import { apiClient } from "../../../api/client";

export interface SubmitVotePayload {
  election_id: number;
  choices: { candidate_id: number }[];
}

export interface SubmitVoteResponse {
  message: string;
  votes_recorded: number;
  ballot_id?: number;
  submitted_at?: string;
}

export interface VoteStatusResponse {
  has_voted: boolean;
  election_id: number | null;
  submitted_at: string | null;
  choices_count: number | null;
  election_title: string | null;
}

export const votesApi = {
  submit: async (payload: SubmitVotePayload): Promise<SubmitVoteResponse> => {
    const res = await apiClient.post<SubmitVoteResponse>(
      "/votes/submit/",
      payload
    );
    return res.data;
  },

  getStatus: async (electionId?: number): Promise<VoteStatusResponse> => {
    const res = await apiClient.get<VoteStatusResponse>("/votes/status/", {
      params: electionId ? { election_id: electionId } : undefined,
    });
    return res.data;
  },
};

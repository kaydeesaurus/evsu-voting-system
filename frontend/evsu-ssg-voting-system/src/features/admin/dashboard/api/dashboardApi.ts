import { apiClient } from "../../../../api/client";
import type { VoteLogRow } from "../../blockchain/api/votesLogApi";
import type { FaceLogRow } from "../../face_scan/api/faceLogApi";
import type { VotingAuditRow } from "../../audit/api/votingAuditApi";

export interface DashboardElection {
  id: number;
  title: string;
  is_activated: boolean;
  is_background: boolean;
  status: string;
  start_time: string;
  end_time: string;
}

export interface DashboardStats {
  total_voters: number;
  voters_ready: number;
  total_candidates: number;
  ballots_submitted: number;
  votes_cast: number;
  remaining_voters: number;
  turnout_percent: number | null;
  blockchain_confirmed: number;
  blockchain_failed: number;
  face_attempts_24h: number;
  face_pass_rate_24h: number | null;
}

export interface ResultCandidateRow {
  candidate_id: number;
  name: string;
  votes: number;
}

export interface ResultPositionRow {
  position_id: number;
  position_name: string;
  candidates: ResultCandidateRow[];
}

export interface VoterTimelineRow {
  id: number;
  voter_username: string;
  election_title: string;
  choices_count: number;
  submitted_at: string;
}

export interface AdminDashboardData {
  activated_election: DashboardElection | null;
  background_election: DashboardElection | null;
  stats: DashboardStats;
  results: ResultPositionRow[];
  voter_timeline: VoterTimelineRow[];
  blockchain_logs: VoteLogRow[];
  system_logs: VotingAuditRow[];
  face_logs: FaceLogRow[];
}

export const dashboardApi = {
  get: async (): Promise<AdminDashboardData> => {
    const res = await apiClient.get<AdminDashboardData>("/admin/dashboard/");
    return res.data;
  },
};

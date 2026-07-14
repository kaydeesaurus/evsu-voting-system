import type { Election } from "../../admin/elections/api/electionsApi";

export type { Election };

export interface BallotCandidate {
  id: number;
  /** Full checkbox label: "Last, First Middle (Party)" */
  displayLabel: string;
  fullName: string;
  partyName: string;
}

export interface BallotPosition {
  positionKey: string;
  positionId: number;
  positionName: string;
  scopeLabel?: string;
  maxVotes: number;
  candidates: BallotCandidate[];
}

export interface VoteReviewChoice {
  fullName: string;
  partyName: string;
}

export interface VoteReviewLine {
  positionName: string;
  choices: VoteReviewChoice[];
}

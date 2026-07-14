/**
 * Voter-facing API facade — delegates to existing domain APIs (no duplicate HTTP paths).
 */
import { electionsApi } from "../../admin/elections/api/electionsApi";
import { candidatesApi } from "../../admin/candidates/api/candidatesApi";
import { positionApi } from "../../admin/candidates/api/positionApi";

export const votingApi = {
  getBackgroundElection: electionsApi.getBackground,
  getActivatedElection: electionsApi.getActivated,
  /** Voter ballot uses the activated election only. */
  getVotingElection: electionsApi.getActivated,
  getElectionPositions: async (electionId: number) => {
    try {
      return await electionsApi.getElectionPositions(electionId);
    } catch {
      return null;
    }
  },
  getPositions: () => positionApi.getAll(1, 500).then((d) => d.results),
  getCandidates: (electionId?: number) =>
    candidatesApi.getAll(1, 500, {
      election_id: electionId ?? null,
    }),
};

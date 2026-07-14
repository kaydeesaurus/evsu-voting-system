import {
  electionsApi,
  type ElectionPosition,
} from "../../elections/api/electionsApi";

export type { ElectionPosition };

export const electionPositionApi = {
  list: electionsApi.getElectionPositions,
  add: electionsApi.addPositionToElection,
  update: electionsApi.updateElectionPosition,
  remove: electionsApi.removePositionFromElection,
};

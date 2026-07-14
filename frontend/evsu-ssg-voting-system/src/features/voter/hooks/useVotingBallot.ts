import { useCallback, useEffect, useState } from "react";
import type { CandidateDTO } from "../../admin/candidates/api/candidatesApi";
import type { Position } from "../../admin/candidates/api/positionApi";
import type { Election } from "../../admin/elections/api/electionsApi";
import { voterProfileApi } from "../api/voterProfileApi";
import { votingApi } from "../api/votingApi";
import { votesApi } from "../api/votesApi";
import type { BallotPosition, VoteReviewLine } from "../api/voting.types";
import { formatCandidateName } from "../../../shared/utils/formatCandidateName";
import {
  positionAppliesToVoter,
  scopeSectionLabel,
  type VoterScope,
} from "../utils/ballotScope";

async function buildMaxVotesMap(
  electionId: number,
  positionMeta: Map<string, Position>
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  const electionPositions = await votingApi.getElectionPositions(electionId);

  if (!electionPositions?.length) {
    return map;
  }

  for (const ep of electionPositions) {
    const name = ep.position_name;
    if (!name) continue;
    if (positionMeta.has(name)) {
      map.set(name, ep.max_votes);
    }
  }

  return map;
}

function buildBallotFromCandidates(
  rows: CandidateDTO[],
  maxVotesByPositionName: Map<string, number>,
  positionMeta: Map<string, Position>,
  voterLabels?: { college_name?: string | null; program_name?: string | null }
): BallotPosition[] {
  const byPosition = new Map<string, BallotPosition>();

  for (const row of rows) {
    const key = row.position_name;
    const meta = positionMeta.get(key);
    if (!meta) continue;

    if (!byPosition.has(key)) {
      const positionId = row.position_id ?? meta.id ?? 0;
      byPosition.set(key, {
        positionKey: key,
        positionId,
        positionName: key,
        scopeLabel: scopeSectionLabel(meta, voterLabels),
        maxVotes: maxVotesByPositionName.get(key) ?? 1,
        candidates: [],
      });
    }
    const partyName = row.party_name?.trim() ? row.party_name : "Independent";
    const displayLabel =
      row.last_name != null && row.first_name != null
        ? formatCandidateName(
            row.last_name,
            row.first_name,
            row.middle_name,
            partyName
          )
        : `${row.full_name} (${partyName})`;
    byPosition.get(key)!.candidates.push({
      id: row.id,
      displayLabel,
      fullName: displayLabel,
      partyName,
    });
  }

  const order = { general: 0, college: 1, program: 2 };
  return Array.from(byPosition.values()).sort((a, b) => {
    const ma = positionMeta.get(a.positionName);
    const mb = positionMeta.get(b.positionName);
    const oa = ma ? (order[ma.scope] ?? 9) : 9;
    const ob = mb ? (order[mb.scope] ?? 9) : 9;
    if (oa !== ob) return oa - ob;
    return a.positionName.localeCompare(b.positionName);
  });
}

export function useVotingBallot() {
  const [election, setElection] = useState<Election | null>(null);
  const [positions, setPositions] = useState<BallotPosition[]>([]);
  const [selections, setSelections] = useState<Record<string, number[]>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBallot = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const active = await votingApi.getVotingElection();

      if (!active) {
        setError(
          "No activated election is open for voting. Check back when voting starts."
        );
        setElection(null);
        setPositions([]);
        return;
      }

      if (!active.isActivated) {
        setError(
          "Voting is not open. An administrator must activate an election first."
        );
        setElection(null);
        setPositions([]);
        return;
      }

      setElection(active);

      const [profile, { results: candidates }, allPositions] = await Promise.all([
        voterProfileApi.getMe(),
        votingApi.getCandidates(active.id),
        votingApi.getPositions(),
      ]);

      if (!profile.program_id) {
        setError("Confirm your program before voting.");
        setPositions([]);
        return;
      }

      const voterScope: VoterScope = {
        programId: profile.program_id,
        collegeId: profile.college_id,
      };

      const positionMeta = new Map<string, Position>();
      for (const p of allPositions) {
        if (positionAppliesToVoter(p, voterScope)) {
          positionMeta.set(p.name, p);
        }
      }

      const visibleCandidates = candidates.filter((c) =>
        positionMeta.has(c.position_name)
      );

      const maxVotesMap = await buildMaxVotesMap(active.id, positionMeta);
      const ballot = buildBallotFromCandidates(
        visibleCandidates,
        maxVotesMap,
        positionMeta,
        {
          college_name: profile.college_name,
          program_name: profile.program_name,
        }
      );

      setPositions(ballot);
      setSelections({});
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 404) {
        setError(
          "No activated election is available. Ask an admin to activate one."
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to load voting ballot."
        );
      }
      setElection(null);
      setPositions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBallot();
  }, [loadBallot]);

  const toggleCandidate = (
    positionKey: string,
    candidateId: number,
    maxVotes: number
  ) => {
    setSelections((prev) => {
      const current = prev[positionKey] ?? [];
      const isSelected = current.includes(candidateId);

      if (isSelected) {
        return {
          ...prev,
          [positionKey]: current.filter((id) => id !== candidateId),
        };
      }

      if (maxVotes <= 1) {
        return { ...prev, [positionKey]: [candidateId] };
      }

      if (current.length >= maxVotes) {
        return prev;
      }

      return { ...prev, [positionKey]: [...current, candidateId] };
    });
  };

  const isSelected = (positionKey: string, candidateId: number) =>
    (selections[positionKey] ?? []).includes(candidateId);

  const hasSelections = Object.values(selections).some(
    (ids) => ids.length > 0
  );

  const buildSubmitPayload = () => {
    if (!election) return null;
    const choices: { candidate_id: number }[] = [];
    for (const pos of positions) {
      const ids = selections[pos.positionKey] ?? [];
      for (const candidateId of ids) {
        choices.push({ candidate_id: candidateId });
      }
    }
    return { election_id: election.id, choices };
  };

  const buildChoicesSummary = (): VoteReviewLine[] =>
    positions
      .map((pos) => {
        const selectedIds = selections[pos.positionKey] ?? [];
        const choices = pos.candidates
          .filter((c) => selectedIds.includes(c.id))
          .map((c) => ({
            fullName: c.displayLabel,
            partyName: c.partyName,
          }));
        return {
          positionName: pos.positionName,
          choices,
        };
      })
      .filter((line) => line.choices.length > 0);

  const submitBallot = async (): Promise<
    | {
        ok: true;
        submittedAt: string;
        votesRecorded: number;
        choicesSummary: VoteReviewLine[];
      }
    | { ok: false; message: string }
  > => {
    const payload = buildSubmitPayload();
    if (!payload?.choices.length) {
      return { ok: false, message: "No selections to submit." };
    }

    const choicesSummary = buildChoicesSummary();

    setSubmitting(true);
    try {
      const res = await votesApi.submit(payload);
      setSelections({});
      return {
        ok: true,
        submittedAt: res.submitted_at ?? new Date().toISOString(),
        votesRecorded: res.votes_recorded,
        choicesSummary,
      };
    } catch (err: unknown) {
      const data = (
        err as {
          response?: {
            data?: { detail?: string; non_field_errors?: string[] };
          };
        }
      )?.response?.data;
      const detail =
        (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) ||
        (typeof data?.detail === "string" ? data.detail : null) ||
        (Array.isArray(data) && typeof data[0] === "string" ? data[0] : null);
      const message =
        detail ||
        (err instanceof Error ? err.message : "Failed to submit vote.");
      return { ok: false, message };
    } finally {
      setSubmitting(false);
    }
  };

  const getReviewSummary = (): VoteReviewLine[] =>
    positions.map((pos) => {
      const selectedIds = selections[pos.positionKey] ?? [];
      const choices = pos.candidates
        .filter((c) => selectedIds.includes(c.id))
        .map((c) => ({
          fullName: c.displayLabel,
          partyName: c.partyName,
        }));
      return {
        positionName: pos.positionName,
        choices,
      };
    });

  return {
    election,
    positions,
    selections,
    loading,
    submitting,
    error,
    hasSelections,
    getReviewSummary,
    submitBallot,
    toggleCandidate,
    isSelected,
    reload: loadBallot,
  };
}

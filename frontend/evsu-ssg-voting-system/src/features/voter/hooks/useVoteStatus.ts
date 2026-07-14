import { useCallback, useEffect, useState } from "react";
import { votesApi, type VoteStatusResponse } from "../api/votesApi";

export function useVoteStatus(electionId?: number | null) {
  const [status, setStatus] = useState<VoteStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await votesApi.getStatus(electionId ?? undefined);
      setStatus(data);
    } catch (err) {
      setStatus(null);
      setError(
        err instanceof Error ? err.message : "Failed to check vote status."
      );
    } finally {
      setLoading(false);
    }
  }, [electionId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, loading, error, refresh };
}

import { useCallback, useEffect, useState } from "react";
import { electionsApi, type Election } from "../../admin/elections/api/electionsApi";
import { formatDateRange } from "../../../shared/utils/formatDate";

export function useActivatedElection() {
  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const active = await electionsApi.getActivated();

      if (!active) {
        setElection(null);
        setError("No activated election at the moment. Check back later.");
        return;
      }

      setElection(active);
    } catch (err: unknown) {
      setElection(null);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load activated election."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dateRange =
    election != null
      ? formatDateRange(election.startDate, election.endDate)
      : "";

  return {
    election,
    dateRange,
    loading,
    error,
    reload: load,
  };
}

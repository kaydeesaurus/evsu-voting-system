import { useCallback, useEffect, useState } from "react";
import { votingAuditApi, type VotingAuditRow } from "../api/votingAuditApi";

export function useVotingAuditLogs() {
  const [rows, setRows] = useState<VotingAuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionFilter, setActionFilter] = useState<string | null>(null);
  const [successFilter, setSuccessFilter] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await votingAuditApi.getAll({
        action: actionFilter ?? undefined,
        success: successFilter ?? undefined,
      });
      setRows(data.results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load voting audit logs."
      );
    } finally {
      setLoading(false);
    }
  }, [actionFilter, successFilter]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  return {
    rows,
    loading,
    error,
    actionFilter,
    successFilter,
    updateActionFilter: setActionFilter,
    updateSuccessFilter: setSuccessFilter,
    refresh: fetchLogs,
  };
}

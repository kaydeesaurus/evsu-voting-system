import { useCallback, useEffect, useMemo, useState } from "react";
import { votesLogApi, type VoteLogRow } from "../api/votesLogApi";

const PAGE_SIZE = 10;

export function useVoteLogs() {
  const [allRows, setAllRows] = useState<VoteLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await votesLogApi.getAll({
        blockchain_status: statusFilter || undefined,
      });
      setAllRows(data.results);
      setPage(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load vote logs."
      );
      setAllRows([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const totalPages = Math.max(1, Math.ceil(allRows.length / PAGE_SIZE));

  const rows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return allRows.slice(start, start + PAGE_SIZE);
  }, [allRows, page]);

  const updateStatusFilter = (value: string | null) => {
    setStatusFilter(value);
  };

  return {
    rows,
    loading,
    error,
    page,
    totalPages,
    statusFilter,
    setPage,
    updateStatusFilter,
    refresh: fetchLogs,
  };
}

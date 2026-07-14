import { useCallback, useEffect, useState } from "react";
import { faceLogApi, type FaceLogRow } from "../api/faceLogApi";

export function useFaceLogs() {
  const [rows, setRows] = useState<FaceLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successFilter, setSuccessFilter] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await faceLogApi.getAll({
        success: successFilter ?? undefined,
      });
      setRows(data.results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load face scan logs."
      );
    } finally {
      setLoading(false);
    }
  }, [successFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    rows,
    loading,
    error,
    successFilter,
    updateSuccessFilter: setSuccessFilter,
    refresh: fetchLogs,
  };
}

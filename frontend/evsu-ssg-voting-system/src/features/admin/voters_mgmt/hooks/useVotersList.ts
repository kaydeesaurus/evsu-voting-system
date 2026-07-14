import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "../../../../shared/hooks/useDebounce";
import { votersApi, type Voter } from "../api/voters_mgmtApi";

export type ProgramConfirmedFilter = "" | "true" | "false";

export function useVotersList() {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  const [programFilter, setProgramFilter] =
    useState<ProgramConfirmedFilter>("");

  const [voters, setVoters] = useState<Voter[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await votersApi.list({
        search: debouncedSearch,
        program_confirmed: programFilter || undefined,
      });
      setVoters(data);
      setSelectedId((prev) =>
        prev && data.some((v) => v.id === prev) ? prev : null
      );
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Failed to load voters."
      );
      setVoters([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, programFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const selected =
    voters.find((v) => v.id === selectedId) ?? null;

  const selectById = (id: number) => {
    setSelectedId(id);
  };

  const clearSelection = () => {
    setSelectedId(null);
  };

  return {
    voters,
    loading,
    error,
    searchInput,
    setSearchInput,
    programFilter,
    setProgramFilter,
    selected,
    selectedId,
    selectById,
    clearSelection,
    refresh: load,
  };
}

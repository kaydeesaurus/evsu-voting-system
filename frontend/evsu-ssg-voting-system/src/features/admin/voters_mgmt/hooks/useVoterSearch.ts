import { useCallback, useRef, useState } from "react";
import { votersApi, type Voter } from "../api/voters_mgmtApi";

export function useVoterSearch() {
  const [results, setResults] = useState<Voter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await votersApi.list({ search: trimmed });
        setResults(data);
      } catch (err: unknown) {
        setResults([]);
        const detail = (err as { response?: { data?: { detail?: string } } })
          ?.response?.data?.detail;
        setError(
          typeof detail === "string"
            ? detail
            : "Could not search voters. Try again."
        );
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  return {
    results,
    loading,
    error,
    search,
    setResults,
  };
}

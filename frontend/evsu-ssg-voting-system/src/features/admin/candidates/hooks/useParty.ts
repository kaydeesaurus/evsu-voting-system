import { useState, useEffect, useRef } from "react";
import { partyApi, type Party } from "../api/partyApi";

interface Filters {
  search?: string;
  election_id?: number | null;
}

export function useParties(pageSize = 10) {
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState<Filters>({
    search: "",
    election_id: null,
  });

  const isFetching = useRef(false);
  const isMutating = useRef(false);

    type ApiHandlers<T> = {
      onStart?: () => void;
      onSuccess?: (data: T) => void;
      onError?: (error: unknown) => void;
      onFinally?: () => void;
    };

    const handleApiCall = async <T>(
      fn: () => Promise<T>,
      handlers?: ApiHandlers<T>
      ): Promise<T | undefined> => {
      handlers?.onStart?.();
      try {
          const data = await fn();
          handlers?.onSuccess?.(data);
          return data;
      } catch (err) {
          handlers?.onError?.(err);
      } finally {
          handlers?.onFinally?.();
      }
    };

  const fetchParties = (pageNumber = 1, customFilters?: Filters) => {
    if (isFetching.current) return;
    isFetching.current = true;

    const appliedFilters = customFilters ?? filters;

    return handleApiCall(
      () => partyApi.getAll(pageNumber, pageSize, appliedFilters),
      {
        onStart: () => {
          setLoading(true);
          setError(null);
        },
        onSuccess: (data) => { 
          setParties(data.results);
          setTotal(data.total);
          setPage(pageNumber);
        },
        onError: (err) => 
          setError(err instanceof Error ? err.message : "Failed to fetch parties"),
        onFinally: () => {
          setLoading(false);
          isFetching.current = false;
        },
      }
    );
  };

  const mutate = async <T>(fn: () => Promise<T>): Promise<T> => {
    if (isMutating.current) throw new Error("Another request in progress");
    isMutating.current = true;
    try {
      return await fn();
    } finally {
      isMutating.current = false;
    }
  };

  const createParty = (data: Partial<Party>) =>
    mutate(async () => {
      const res = await partyApi.create(data);
      setParties((prev) => [res, ...prev]);
      setTotal((prev) => prev + 1);
      return res;
    });

  const updateParty = (id: number, data: Partial<Party>) =>
    mutate(async () => {
      const res = await partyApi.update(id, data);
      setParties((prev) =>
        prev.map((p) => (p.id === id ? res : p))
      );
      return res;
    });

  const deleteParty = (id: number) =>
    mutate(async () => {
      await partyApi.delete(id);
      setParties((prev) => prev.filter((p) => p.id !== id));
      setTotal((prev) => prev - 1);
    });

  const updateFilters = (newFilters: Partial<Filters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    fetchParties(1, updated);
  };

  useEffect(() => {
    fetchParties();
  }, []);

  return {
    parties,
    loading,
    error,
    page,
    total,
    filters,

    fetchParties,
    updateFilters,

    createParty,
    updateParty,
    deleteParty,
  };
}
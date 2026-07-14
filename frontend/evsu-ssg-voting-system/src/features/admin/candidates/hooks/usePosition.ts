import { useState, useEffect, useRef } from "react";
import { positionApi, type Position } from "../api/positionApi";

interface Filters {
  search?: string;
}

export function usePositions(pageSize = 10) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState<Filters>({
    search: "",
  });

  const isFetching = useRef(false);
  const isMutating = useRef(false);

  const handleApiCall = async <T>(
    fn: () => Promise<T>,
    handlers?: {
      onStart?: () => void;
      onSuccess?: (data: T) => void;
      onError?: (err: unknown) => void;
      onFinally?: () => void;
    }
  ) => {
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

  const fetchPositions = (pageNumber = 1, customFilters?: Filters) => {
    if (isFetching.current) return;
    isFetching.current = true;

    const appliedFilters = customFilters ?? filters;

    return handleApiCall(
      () => positionApi.getAll(pageNumber, pageSize, appliedFilters),
      {
        onStart: () => {
          setLoading(true);
          setError(null);
        },
        onSuccess: (data) => {
          setPositions(data.results);
          setTotal(data.total);
          setPage(pageNumber);
        },
        onError: (err) =>
          setError(err instanceof Error ? err.message : "Failed to fetch positions"),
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

  const createPosition = (data: Partial<Position>) =>
    mutate(async () => {
      const res = await positionApi.create(data);
      setPositions((prev) => [res, ...prev]);
      setTotal((prev) => prev + 1);
      return res;
    });

  const updatePosition = (id: number, data: Partial<Position>) =>
    mutate(async () => {
      const res = await positionApi.update(id, data);
      setPositions((prev) =>
        prev.map((p) => (p.id === id ? res : p))
      );
      return res;
    });

  const deletePosition = (id: number) =>
    mutate(async () => {
      await positionApi.delete(id);
      setPositions((prev) => prev.filter((p) => p.id !== id));
      setTotal((prev) => prev - 1);
    });

  const updateFilters = (newFilters: Partial<Filters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    fetchPositions(1, updated);
  };

  useEffect(() => {
    fetchPositions();
  }, []);

  return {
    positions,
    loading,
    error,
    page,
    total,
    filters,

    fetchPositions,
    updateFilters,

    createPosition,
    updatePosition,
    deletePosition,
  };
}
import { useState, useEffect, useRef } from "react";
import { candidatesApi, type CandidateDTO } from "../api/candidatesApi";
import type {
  CreateCandidatePayload,
  UpdateCandidatePayload,
} from "../api/candidates.types";

interface Filters {
  search?: string;
  position?: string | null;
  party?: string | null;
  election_id?: number | null;
}

export function useCandidates(pageSize = 10, electionId?: number | null) {
  const [candidates, setCandidates] = useState<CandidateDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState<Filters>({
    search: "",
    position: null,
    party: null,
  });

  const isFetching = useRef(false);
  const isMutating = useRef(false);

  const fetchCandidates = async (
    pageNumber = 1,
    customFilters?: Filters
  ) => {
    if (isFetching.current) return;
    isFetching.current = true;

    const appliedFilters = customFilters ?? filters;

    try {
      setLoading(true);
      setError(null);

      const data = await candidatesApi.getAll(pageNumber, pageSize, {
        ...appliedFilters,
        election_id: electionId ?? appliedFilters.election_id ?? null,
      });

      setCandidates(data.results);
      setTotal(data.total);
      setPage(pageNumber);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch candidates"
      );
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  };

  // 🔥 MUTATION WRAPPER
  const mutateCandidate = async <T>(fn: () => Promise<T>): Promise<T> => {
    if (isMutating.current) throw new Error("Another request in progress");
    isMutating.current = true;

    try {
      return await fn();
    } finally {
      isMutating.current = false;
    }
  };

  // CREATE
  const createCandidate = (data: CreateCandidatePayload) =>
    mutateCandidate(async () => {
      const newCandidate = await candidatesApi.create(data);

      await fetchCandidates(page, filters);

      return newCandidate;
    });

  // ✅ FIXED NAME: updateCandidate (IMPORTANT)
  const updateCandidate = (id: number, data: UpdateCandidatePayload) =>
    mutateCandidate(async () => {
      const updated = await candidatesApi.update(id, data);

      await fetchCandidates(page, filters);

      return updated;
    });

  // DELETE
  const deleteCandidate = (id: number) =>
    mutateCandidate(async () => {
      await candidatesApi.delete(id);

      await fetchCandidates(page, filters);
    });

  // FILTERS
  const updateFilters = (newFilters: Partial<Filters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    fetchCandidates(1, updated);
  };

  const totalPages = Math.ceil(total / pageSize);

  // INITIAL LOAD
  useEffect(() => {
    fetchCandidates(1, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [electionId]);

  return {
    candidates,
    loading,
    error,
    page,
    totalPages,
    filters,

    fetchCandidates,
    updateFilters,

    createCandidate,
    updateCandidate,
    deleteCandidate,
  };
}
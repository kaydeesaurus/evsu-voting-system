import { useState } from "react";
import { useCandidates } from "./useCandidates";

interface CandidateFilters {
  position?: string | null;
  party?: string | null;
  scope?: string | null;
}

export function useCandidateFilters() {
  const { fetchCandidates } = useCandidates();
  
  const [filters, setFilters] = useState<CandidateFilters>({
    position: null,
    party: null,
    scope: null,
  });

  const updateFilters = (newFilters: Partial<CandidateFilters>) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newFilters };

      // trigger fetch (you can connect this to your existing hook)
      fetchCandidates(1, updated);

      return updated;
    });
  };

  return {
    filters,
    updateFilters,
  };
}
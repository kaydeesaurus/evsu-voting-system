// usePrograms.ts
import { useState, useEffect } from "react";
import { programsApi, type Program } from "../api/programsApi";

export function usePrograms() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const data = await programsApi.getAll();
      setPrograms(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  return {
    programs,
    loading,
  };
}
// useColleges.ts
import { useState, useEffect } from "react";
import { collegesApi, type College } from "../api/collegesApi";

export function useColleges() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const data = await collegesApi.getAll();
      setColleges(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  return {
    colleges,
    loading,
  };
}
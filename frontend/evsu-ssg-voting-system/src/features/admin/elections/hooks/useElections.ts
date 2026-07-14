import { useState, useEffect, useRef } from "react";
import { electionsApi, type Election } from "../api/electionsApi";
export function useElections(pageSize = 10) {
  const [elections, setElections] = useState<Election[]>([]);
  const [backgroundElection, setBackground] = useState<Election | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bgLoading, setBgLoading] = useState(false);
  const [bgError, setBgError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const isFetchingList = useRef(false);
  const isMutating = useRef(false);
  const isFetchingBg = useRef(false);

  const handleApiCall = async <T>(
    fn: () => Promise<T>,
    { onStart, onSuccess, onError, onFinally }: {
      onStart?: () => void;
      onSuccess?: (data: T) => void;
      onError?: (err: unknown) => void;
      onFinally?: () => void;
    } = {}
  ) => {
    onStart?.();
    try {
      const data = await fn();
      onSuccess?.(data);
      return data;
    } catch (err: unknown) {
      onError?.(err);
    } finally {
      onFinally?.();
    }
  };

  const fetchElections = (pageNumber = 1) => {
    if (isFetchingList.current) return;
    isFetchingList.current = true;

    return handleApiCall(
      () => electionsApi.getAll(pageNumber, pageSize),
      {
        onStart: () => { setLoading(true); setError(null); },
        onSuccess: (data) => { 
          setElections(data.results); 
          setTotal(data.total); 
          setPage(pageNumber); 
        },
        onError: (err) => setError(err instanceof Error ? err.message : "Failed to fetch elections"),
        onFinally: () => { setLoading(false); isFetchingList.current = false; }
      }
    );
  };

  const getBackgroundElection = () => {
    if (isFetchingBg.current) return;
    isFetchingBg.current = true;

    return handleApiCall(
      () => electionsApi.getBackground(),
      {
        onStart: () => { setBgLoading(true); setBgError(null); },
        onSuccess: setBackground,
        onError: (err) => setBgError(err instanceof Error ? err.message : "Failed to fetch background election"),
        onFinally: () => { setBgLoading(false); isFetchingBg.current = false; }
      }
    );
  };

  const mutateElection = async <T>(fn: () => Promise<T>): Promise<T> => {
    if (isMutating.current) throw new Error("Another request in progress");
    isMutating.current = true;
    try {
      const result = await fn();
      return result;
    } finally {
      isMutating.current = false;
    }
  };

  const createElection = (data: Partial<Election>) =>
    mutateElection(async () => {
      const newElection = await electionsApi.create(data);
      setElections(prev => [newElection, ...prev]);
      setTotal(prev => prev + 1);
      return newElection;
    });

  const editElection = (id: number, data: Partial<Election>) =>
    mutateElection(async () => {
      const updated = await electionsApi.update(id, data);
      setElections(prev => prev.map(e => e.id === id ? updated : e));
      return updated;
    });

  const activateElection = (id: number) =>
    mutateElection(async () => {
      const activated = await electionsApi.activate(id);
      setElections(prev =>
        prev.map((e) =>
          e.id === id ? activated : { ...e, isActivated: false }
        )
      );
      return activated;
    });

  const deactivateElection = (id: number) =>
    mutateElection(async () => {
      const ended = await electionsApi.deactivate(id);
      setElections(prev =>
        prev.map((e) =>
          e.id === id ? ended : e
        )
      );
      return ended;
    });

  const setBackgroundElection = (id: number) =>
    mutateElection(async () => {
      const updated = await electionsApi.setBackground(id);
      setElections(prev => prev.map(e => e.id === id ? updated : e));
      return updated;
    });

  const deleteElection = (id: number) =>
    mutateElection(async () => {
      await electionsApi.delete(id);
      setElections(prev => prev.filter(e => e.id !== id));
      setTotal(prev => prev - 1);
    });

  const nextPage = () => {
    if (loading || page * pageSize >= total) return;
    fetchElections(page + 1);
  };

  const prevPage = () => {
    if (loading || page <= 1) return;
    fetchElections(page - 1);
  };

  const totalPages = Math.ceil(total / pageSize);

  useEffect(() => { fetchElections(); }, []);

  return {
    elections,
    backgroundElection,
    loading,
    error,
    bgLoading,
    bgError,
    page,
    pageSize,
    total,
    totalPages,
    fetchElections,
    nextPage,
    prevPage,
    createElection,
    editElection,
    activateElection,
    deactivateElection,
    endElection: deactivateElection,
    setBackgroundElection,
    getBackgroundElection,
    deleteElection,
  };
}
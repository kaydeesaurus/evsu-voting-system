import { useCallback, useEffect, useState } from "react";
import {
  electionPositionApi,
  type ElectionPosition,
} from "../api/electionPositionApi";

export function useElectionPositions(electionId: number | null) {
  const [items, setItems] = useState<ElectionPosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    if (electionId == null) {
      setItems([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await electionPositionApi.list(electionId);
      setItems(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load ballot positions."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [electionId]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addToBallot = async (positionId: number, maxVotes: number) => {
    if (electionId == null) throw new Error("No background election.");
    const created = await electionPositionApi.add(electionId, {
      position: positionId,
      max_votes: maxVotes,
    });
    setItems((prev) => [...prev, created]);
    return created;
  };

  const updateMaxVotes = async (
    electionPositionId: number,
    maxVotes: number
  ) => {
    if (electionId == null) throw new Error("No background election.");
    const updated = await electionPositionApi.update(
      electionId,
      electionPositionId,
      { max_votes: maxVotes }
    );
    setItems((prev) =>
      prev.map((row) => (row.id === electionPositionId ? updated : row))
    );
    return updated;
  };

  const removeFromBallot = async (electionPositionId: number) => {
    if (electionId == null) throw new Error("No background election.");
    await electionPositionApi.remove(electionId, electionPositionId);
    setItems((prev) => prev.filter((row) => row.id !== electionPositionId));
  };

  return {
    items,
    loading,
    error,
    fetchItems,
    addToBallot,
    updateMaxVotes,
    removeFromBallot,
  };
}

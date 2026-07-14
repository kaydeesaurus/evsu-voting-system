// src/features/admin/contexts/BackgroundElectionContext.tsx
import { createContext, useState, useEffect, type ReactNode } from "react";
import { useElections } from "../../features/admin/elections/hooks/useElections";
import type { Election } from "../../features/admin/elections/api/electionsApi";

export type BackgroundElectionContextType = {
  backgroundElection: Election | null;
  election_id: number | null;
  setBackgroundElection: (id: number) => Promise<void>;
  refreshBackgroundElection: () => Promise<void>;
  loading: boolean;
  error: string | null;
};

const BackgroundElectionContext = createContext<BackgroundElectionContextType | undefined>(undefined);

export const BackgroundElectionProvider = ({ children }: { children: ReactNode }) => {
  const { setBackgroundElection: setBg, getBackgroundElection, bgLoading, bgError } = useElections();
  const [bgState, setBgState] = useState<Election | null>(null);

  // Fetch background election once on mount
  useEffect(() => {
    const fetchBackground = async () => {
      const bg = await getBackgroundElection();
      if (bg) {
        setBgState(bg);
      }
    };
    fetchBackground();
    }, []); // run once on mount

  const refreshBackgroundElection = async () => {
    const bg = await getBackgroundElection();
    if (bg) setBgState(bg);
  };

  const setBackgroundElection = async (id: number) => {
    const updated = await setBg(id); // update via API
    setBgState(updated);
  };

  return (
    <BackgroundElectionContext.Provider
      value={{
        backgroundElection: bgState,
        election_id: bgState?.id ?? null,
        setBackgroundElection,
        refreshBackgroundElection,
        loading: bgLoading,
        error: bgError,
      }}
    >
      {children}
    </BackgroundElectionContext.Provider>
  );
};

// Export the context itself for the hook to use
export { BackgroundElectionContext };
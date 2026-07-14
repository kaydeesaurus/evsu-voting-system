// src/features/admin/hooks/useBackgroundElection.ts
import { useContext } from "react";
import { BackgroundElectionContext, type BackgroundElectionContextType } from "../../../../shared/contexts/BackgroundElectionContext";

export const useBackgroundElection = (): BackgroundElectionContextType => {
  const context = useContext(BackgroundElectionContext);
  if (!context) throw new Error("useBackgroundElection must be used within BackgroundElectionProvider");
  return context;
};
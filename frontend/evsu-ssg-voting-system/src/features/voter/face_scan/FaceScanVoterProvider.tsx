import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isFaceScanDisabled } from "../constants";
import { faceScanApi, type FaceScanStatus } from "./api/faceScanApi";
import FaceScanVerifyModal, {
  type FaceScanPurpose,
} from "./components/FaceScanVerifyModal";
import { applyFaceStatusToLocal } from "./hooks/useFaceScanStatus";

type FaceScanGateFn = (options: {
  purpose: FaceScanPurpose;
  onAllowed: () => void;
}) => void;

interface FaceScanVoterContextValue {
  status: FaceScanStatus | null;
  loading: boolean;
  refreshStatus: (silent?: boolean) => Promise<FaceScanStatus | null>;
  requireFaceScan: FaceScanGateFn;
}

const FaceScanVoterContext = createContext<FaceScanVoterContextValue | null>(
  null
);

export function FaceScanVoterProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<FaceScanStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [purpose, setPurpose] = useState<FaceScanPurpose>("participate");
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(
    null
  );

  const refreshStatus = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await faceScanApi.getStatus();
      setStatus(data);
      applyFaceStatusToLocal(data);
      return data;
    } catch {
      setStatus(null);
      return null;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const requireFaceScan: FaceScanGateFn = useCallback(
    ({ purpose: p, onAllowed }) => {
      if (isFaceScanDisabled()) {
        onAllowed();
        return;
      }

      const runCheck = async () => {
        if (p === "participate") {
          const current = await refreshStatus(true);
          if (!current?.enabled || current.verified) {
            onAllowed();
            return;
          }
        }
        // Finalize always opens face scan (second layer before submit).
        setPurpose(p);
        setPendingAction(() => onAllowed);
        setModalOpen(true);
      };

      void runCheck();
    },
    [refreshStatus]
  );

  const handleVerified = useCallback(
    (newStatus: FaceScanStatus) => {
      setStatus(newStatus);
      setModalOpen(false);
      const action = pendingAction;
      setPendingAction(null);
      action?.();
    },
    [pendingAction]
  );

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setPendingAction(null);
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const value = useMemo(
    () => ({
      status,
      loading,
      refreshStatus,
      requireFaceScan,
    }),
    [status, loading, refreshStatus, requireFaceScan]
  );

  return (
    <FaceScanVoterContext.Provider value={value}>
      {children}
      <FaceScanVerifyModal
        opened={modalOpen}
        purpose={purpose}
        onClose={handleCloseModal}
        onVerified={handleVerified}
      />
    </FaceScanVoterContext.Provider>
  );
}

export function useFaceScanVoter() {
  const ctx = useContext(FaceScanVoterContext);
  if (!ctx) {
    throw new Error("useFaceScanVoter must be used within FaceScanVoterProvider");
  }
  return ctx;
}

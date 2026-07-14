import { useCallback, useEffect, useState } from "react";
import {
  clearFaceScanLocal,
  setFaceEnrolled,
  setFaceScanDisabled,
  setFaceVerified,
} from "../../constants";
import { faceScanApi, type FaceScanStatus } from "../api/faceScanApi";

export function applyFaceStatusToLocal(status: FaceScanStatus) {
  if (!status.enabled) {
    setFaceScanDisabled(true);
    return;
  }
  setFaceScanDisabled(false);
  setFaceEnrolled(status.enrolled);
  setFaceVerified(status.verified);
}

export function useFaceScanStatus() {
  const [status, setStatus] = useState<FaceScanStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setLoading(true);
    }
    try {
      const data = await faceScanApi.getStatus();
      setStatus(data);
      applyFaceStatusToLocal(data);
      return data;
    } catch {
      setStatus(null);
      return null;
    } finally {
      if (!options?.silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { status, loading, refresh };
}

export async function syncFaceScanFromServer() {
  try {
    const data = await faceScanApi.getStatus();
    applyFaceStatusToLocal(data);
    return data;
  } catch {
    clearFaceScanLocal();
    return null;
  }
}

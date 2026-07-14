import { useCallback, useMemo, useState, type ReactNode } from "react";
import OutlineButton from "../../../../shared/components/OutlineButton";
import { VOTER_MAROON, isFaceScanDisabled } from "../../constants";
import { faceScanApi, type FaceScanStatus } from "../api/faceScanApi";
import { buildFaceScanSteps } from "../faceScanProgress";
import FaceScanCamera from "./FaceScanCamera";
import FaceScanStepProgress from "./FaceScanStepProgress";
import FaceScanWorkbench from "./FaceScanWorkbench";
import { applyFaceStatusToLocal } from "../hooks/useFaceScanStatus";
import styles from "./FaceVerifyGate.module.css";

type Phase =
  | "idle"
  | "camera_loading"
  | "camera_ready"
  | "capturing"
  | "uploading"
  | "matching"
  | "done"
  | "error";

interface FaceVerifyGateProps {
  children: ReactNode;
  verified: boolean;
  enabled: boolean;
  onRefreshStatus: () => Promise<FaceScanStatus | null | void>;
  onVerifySuccess: () => Promise<FaceScanStatus | null | void>;
}

export default function FaceVerifyGate({
  children,
  verified,
  enabled,
  onRefreshStatus,
  onVerifySuccess,
}: FaceVerifyGateProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [captureIndex, setCaptureIndex] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [statusHint, setStatusHint] = useState<string | null>(null);
  const [refreshingStatus, setRefreshingStatus] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);

  const skipGate = !enabled || isFaceScanDisabled() || verified;
  const hideCamera = ["uploading", "matching"].includes(phase);
  const showProgress = phase !== "idle";

  const steps = useMemo(
    () =>
      buildFaceScanSteps("verify", phase === "idle" ? "camera_loading" : phase, {
        captureIndex,
        captureTotal: 2,
        errorStepId: phase === "error" ? "matching" : undefined,
      }),
    [phase, captureIndex]
  );

  const handlePhaseChange = useCallback((cameraPhase: string, index?: number) => {
    if (cameraPhase === "camera_loading") setPhase("camera_loading");
    else if (cameraPhase === "camera_ready") setPhase("camera_ready");
    else if (cameraPhase === "capturing") {
      setPhase("capturing");
      if (index) setCaptureIndex(index);
    }
  }, []);

  const handleRefreshStatus = async () => {
    setRefreshingStatus(true);
    setError(null);
    setStatusHint(null);
    try {
      const data = await onRefreshStatus();
      if (data) {
        applyFaceStatusToLocal(data);
        if (!data.verified && data.enabled) {
          setStatusHint(
            "Not verified yet. Complete a face scan with the camera above."
          );
        } else if (data.verified) {
          setStatusHint("Verified. Loading ballot…");
        }
      }
    } catch {
      setStatusHint("Could not refresh status. Try again.");
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleCaptured = async (blobs: Blob[]) => {
    setError(null);
    setStatusHint(null);
    setPhase("uploading");
    try {
      setPhase("matching");
      const res = await faceScanApi.verify(blobs);
      applyFaceStatusToLocal(res);
      setPhase("done");
      await onVerifySuccess();
    } catch (err: unknown) {
      setPhase("error");
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Verification failed."
      );
    }
  };

  if (skipGate) {
    return <>{children}</>;
  }

  return (
    <div className={styles.gate}>
      <div className={styles.panel}>
        <h2 className={styles.title}>Face scan required</h2>
        <p className={styles.subtitle}>
          Verify your identity before viewing the ballot. Stay valid for about
          15 minutes after success.
        </p>

        {showProgress && (
          <FaceScanStepProgress title="Verification progress" steps={steps} />
        )}

        <FaceScanWorkbench
          mode="verify"
          hideCamera={hideCamera}
          placeholderText="Matching your face…"
          camera={
            <FaceScanCamera
              key={cameraKey}
              frameCount={2}
              onCaptured={handleCaptured}
              disabled={hideCamera}
              onPhaseChange={handlePhaseChange}
              hint="Same person as registration. Hold still for 2 photos."
            />
          }
        />

        {statusHint && !error && (
          <p className={styles.statusHint} role="status">
            {statusHint}
          </p>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {error && !hideCamera && (
          <button
            type="button"
            className={styles.retryBtn}
            onClick={() => {
              setError(null);
              setStatusHint(null);
              setPhase("idle");
              setCameraKey((k) => k + 1);
            }}
          >
            Scan again
          </button>
        )}

        <div className={styles.actions}>
          <OutlineButton
            text={refreshingStatus ? "Refreshing…" : "Refresh status"}
            onClick={handleRefreshStatus}
            color={VOTER_MAROON}
            disabled={refreshingStatus || hideCamera}
          />
        </div>
      </div>
    </div>
  );
}

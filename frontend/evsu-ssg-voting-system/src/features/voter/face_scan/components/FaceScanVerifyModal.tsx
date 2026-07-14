import { useCallback, useMemo, useState } from "react";
import CustomModal from "../../../../shared/components/CustomModal";
import OutlineButton from "../../../../shared/components/OutlineButton";
import { VOTER_MAROON, isFaceScanDisabled } from "../../constants";
import { faceScanApi, type FaceScanStatus } from "../api/faceScanApi";
import { buildFaceScanSteps } from "../faceScanProgress";
import { applyFaceStatusToLocal } from "../hooks/useFaceScanStatus";
import FaceScanCamera from "./FaceScanCamera";
import FaceScanStepProgress from "./FaceScanStepProgress";
import FaceScanWorkbench from "./FaceScanWorkbench";
import styles from "./FaceScanVerifyModal.module.css";

export type FaceScanPurpose = "participate" | "finalize";

type Phase =
  | "idle"
  | "camera_loading"
  | "camera_ready"
  | "capturing"
  | "uploading"
  | "matching"
  | "done"
  | "error";

interface FaceScanVerifyModalProps {
  opened: boolean;
  purpose: FaceScanPurpose;
  onClose: () => void;
  onVerified: (status: FaceScanStatus) => void;
}

const TITLES: Record<FaceScanPurpose, string> = {
  participate: "Face scan — enter voting",
  finalize: "Face scan — finalize vote",
};

const SUBTITLES: Record<FaceScanPurpose, string> = {
  participate:
    "Verify your identity before opening the ballot. Required once per voting session (~15 min).",
  finalize:
    "Verify your identity again before your vote is submitted to the server and blockchain.",
};

export default function FaceScanVerifyModal({
  opened,
  purpose,
  onClose,
  onVerified,
}: FaceScanVerifyModalProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [captureIndex, setCaptureIndex] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(0);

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

  const resetLocal = useCallback(() => {
    setPhase("idle");
    setCaptureIndex(1);
    setError(null);
    setCameraKey((k) => k + 1);
  }, []);

  const handlePhaseChange = useCallback((cameraPhase: string, index?: number) => {
    if (cameraPhase === "camera_loading") setPhase("camera_loading");
    else if (cameraPhase === "camera_ready") setPhase("camera_ready");
    else if (cameraPhase === "capturing") {
      setPhase("capturing");
      if (index) setCaptureIndex(index);
    }
  }, []);

  const handleCaptured = async (blobs: Blob[]) => {
    setError(null);
    setPhase("uploading");
    try {
      setPhase("matching");
      const res = await faceScanApi.verify(blobs);
      applyFaceStatusToLocal(res);
      setPhase("done");
      onVerified(res);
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

  const handleClose = () => {
    resetLocal();
    onClose();
  };

  if (isFaceScanDisabled()) {
    return null;
  }

  return (
    <CustomModal
      opened={opened}
      onClose={handleClose}
      title={TITLES[purpose]}
      size="xl"
    >
      <div className={styles.body}>
        <p className={styles.subtitle}>{SUBTITLES[purpose]}</p>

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

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          {error && !hideCamera && (
            <OutlineButton
              text="Try again"
              onClick={resetLocal}
              color={VOTER_MAROON}
            />
          )}
          <OutlineButton text="Cancel" onClick={handleClose} color={VOTER_MAROON} />
        </div>
      </div>
    </CustomModal>
  );
}

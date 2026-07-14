import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import { clearAuthSession } from "../../../../shared/utils/authSession";
import { isFaceEnrolled, VOTER_MAROON } from "../../constants";
import { faceScanApi } from "../api/faceScanApi";
import FaceScanCamera from "../components/FaceScanCamera";
import FaceScanStepProgress from "../components/FaceScanStepProgress";
import FaceScanWorkbench from "../components/FaceScanWorkbench";
import { applyFaceStatusToLocal } from "../hooks/useFaceScanStatus";
import { buildFaceScanSteps } from "../faceScanProgress";
import styles from "./VoterEnrollFacePage.module.css";

type Phase =
  | "idle"
  | "camera_loading"
  | "camera_ready"
  | "capturing"
  | "uploading"
  | "processing"
  | "done"
  | "error";

export default function VoterEnrollFacePage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("idle");
  const [captureIndex, setCaptureIndex] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);

  const showProgress = phase !== "idle";
  const hideCamera = ["uploading", "processing"].includes(phase);

  const steps = useMemo(
    () =>
      buildFaceScanSteps("enroll", phase === "idle" ? "camera_loading" : phase, {
        captureIndex,
        captureTotal: 3,
        errorStepId: phase === "error" ? "capture" : undefined,
      }),
    [phase, captureIndex]
  );

  useEffect(() => {
    if (isFaceEnrolled()) {
      navigate("/voter/dashboard", { replace: true });
      return;
    }
    faceScanApi
      .getStatus()
      .then((s) => {
        applyFaceStatusToLocal(s);
        if (!s.enabled || s.enrolled) {
          navigate("/voter/dashboard", { replace: true });
        }
      })
      .finally(() => setCheckingStatus(false));
  }, [navigate]);

  const handlePhaseChange = useCallback(
    (cameraPhase: string, index?: number) => {
      if (cameraPhase === "camera_loading") setPhase("camera_loading");
      else if (cameraPhase === "camera_ready") setPhase("camera_ready");
      else if (cameraPhase === "capturing") {
        setPhase("capturing");
        if (index) setCaptureIndex(index);
      }
    },
    []
  );

  const handleCaptured = async (blobs: Blob[]) => {
    setError(null);
    setPhase("uploading");
    try {
      setPhase("processing");
      const res = await faceScanApi.enroll(blobs);
      applyFaceStatusToLocal(res);
      setPhase("done");
      setDone(true);
    } catch (err: unknown) {
      setPhase("error");
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Registration failed."
      );
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate("/", { replace: true });
  };

  if (checkingStatus) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <FaceScanStepProgress
            title="Checking face scan status"
            steps={buildFaceScanSteps("enroll", "camera_loading")}
          />
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <FaceScanStepProgress
            title="Registration complete"
            steps={buildFaceScanSteps("enroll", "done")}
          />
          <p className={styles.subtitle}>
            Your face template is saved. You will verify again when you open the
            voting page.
          </p>
          <PrimaryButton
            text="Go to dashboard"
            color={VOTER_MAROON}
            onClick={() => navigate("/voter/dashboard", { replace: true })}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />
      <div className={styles.card}>
        <h1 className={styles.title}>Register face scan</h1>
        <p className={styles.subtitle}>
          One-time setup. We store a numeric face template only — not your
          photos.
        </p>

        {showProgress && (
          <FaceScanStepProgress title="Registration progress" steps={steps} />
        )}

        <FaceScanWorkbench
          mode="enroll"
          hideCamera={hideCamera}
          placeholderText="Building your face template…"
          camera={
            <FaceScanCamera
              key={cameraKey}
              frameCount={3}
              onCaptured={handleCaptured}
              disabled={hideCamera}
              onPhaseChange={handlePhaseChange}
              hint="Center your face in the square. We take 3 photos."
            />
          }
        />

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
              setPhase("idle");
              setCameraKey((k) => k + 1);
            }}
          >
            Try again
          </button>
        )}

        <button
          type="button"
          className={styles.skipLink}
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./FaceScanCamera.module.css";

export type CameraPhase =
  | "camera_loading"
  | "camera_ready"
  | "capturing"
  | "capture_done";

interface FaceScanCameraProps {
  frameCount?: number;
  onCaptured: (blobs: Blob[]) => void;
  disabled?: boolean;
  hint?: string;
  onPhaseChange?: (phase: CameraPhase, captureIndex?: number) => void;
}

export default function FaceScanCamera({
  frameCount = 3,
  onCaptured,
  disabled = false,
  hint = "Center your face in the oval. Good lighting helps.",
  onPhaseChange,
}: FaceScanCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [captureLabel, setCaptureLabel] = useState("");

  const onPhaseChangeRef = useRef(onPhaseChange);
  onPhaseChangeRef.current = onPhaseChange;

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  }, []);

  // Start camera once on mount — do NOT depend on onPhaseChange (new ref each parent render).
  useEffect(() => {
    let cancelled = false;
    onPhaseChangeRef.current?.("camera_loading");

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
          onPhaseChangeRef.current?.("camera_ready");
        }
      } catch {
        setError("Camera access denied or unavailable.");
      }
    };

    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [stopCamera]);

  const waitForVideoDimensions = (video: HTMLVideoElement) =>
    new Promise<void>((resolve) => {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        resolve();
        return;
      }
      const onReady = () => {
        video.removeEventListener("loadedmetadata", onReady);
        resolve();
      };
      video.addEventListener("loadedmetadata", onReady);
    });

  const captureFrames = async () => {
    if (!videoRef.current || disabled || capturing || !cameraReady) return;

    setCapturing(true);
    setError(null);
    onPhaseChangeRef.current?.("capturing", 1);

    const blobs: Blob[] = [];
    const video = videoRef.current;
    await waitForVideoDimensions(video);

    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) {
      setError("Camera not ready yet. Wait a moment and try again.");
      setCapturing(false);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Could not capture image.");
      setCapturing(false);
      return;
    }

    for (let i = 0; i < frameCount; i++) {
      const n = i + 1;
      setCaptureLabel(`Taking photo ${n} of ${frameCount}…`);
      onPhaseChangeRef.current?.("capturing", n);
      await new Promise((r) => setTimeout(r, 700));
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, w, h);
      ctx.restore();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92)
      );
      if (blob) blobs.push(blob);
    }

    setCaptureLabel("");
    setCapturing(false);
    if (blobs.length < 1) {
      setError("Capture failed. Try again.");
      return;
    }
    onPhaseChangeRef.current?.("capture_done");
    stopCamera();
    onCaptured(blobs);
  };

  return (
    <div className={styles.wrap}>
      <div className={`${styles.videoBox} ${capturing ? styles.videoCapturing : ""}`}>
        <video ref={videoRef} className={styles.video} playsInline muted />
        <div className={styles.overlay}>
          <div className={`${styles.oval} ${capturing ? styles.ovalPulse : ""}`} />
        </div>
        {!cameraReady && !error && (
          <div className={styles.videoLoader}>
            <span className={styles.spinner} />
            <span>Starting camera…</span>
          </div>
        )}
        {capturing && (
          <div className={styles.videoLoader}>
            <span className={styles.spinner} />
            <span>{captureLabel}</span>
          </div>
        )}
      </div>
      <p className={styles.hint}>{hint}</p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {cameraReady && !capturing && !error && (
        <button
          type="button"
          className={styles.captureBtn}
          onClick={captureFrames}
          disabled={disabled}
        >
          Capture face ({frameCount} photos)
        </button>
      )}
    </div>
  );
}

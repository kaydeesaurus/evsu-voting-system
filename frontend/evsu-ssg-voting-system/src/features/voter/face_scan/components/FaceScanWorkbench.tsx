import type { ReactNode } from "react";
import FaceScanConstraints from "./FaceScanConstraints";
import styles from "./FaceScanWorkbench.module.css";

interface FaceScanWorkbenchProps {
  mode: "enroll" | "verify";
  camera: ReactNode;
  hideCamera?: boolean;
  placeholderText?: string;
}

export default function FaceScanWorkbench({
  mode,
  camera,
  hideCamera = false,
  placeholderText = "Processing on server…",
}: FaceScanWorkbenchProps) {
  return (
    <div className={styles.workbench}>
      <div className={styles.cameraColumn}>
        {hideCamera ? (
          <div className={styles.cameraPlaceholder}>
            <span className={styles.placeholderSpinner} aria-hidden="true" />
            <span>{placeholderText}</span>
          </div>
        ) : (
          camera
        )}
      </div>
      <div className={styles.constraintsColumn}>
        <FaceScanConstraints mode={mode} />
      </div>
    </div>
  );
}

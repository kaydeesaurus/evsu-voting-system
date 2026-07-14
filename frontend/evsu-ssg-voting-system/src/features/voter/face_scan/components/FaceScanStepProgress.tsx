import type { FaceScanStep } from "../faceScanProgress";
import styles from "./FaceScanStepProgress.module.css";

interface FaceScanStepProgressProps {
  steps: FaceScanStep[];
  title?: string;
}

export default function FaceScanStepProgress({
  steps,
  title = "Progress",
}: FaceScanStepProgressProps) {
  const activeStep = steps.find((s) => s.status === "active");

  return (
    <div className={styles.panel} aria-live="polite" aria-busy={!!activeStep}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {activeStep && (
          <span className={styles.spinner} aria-hidden="true" />
        )}
      </div>
      <ol className={styles.list}>
        {steps.map((step) => (
          <li
            key={step.id}
            className={`${styles.item} ${styles[step.status]}`}
          >
            <span className={styles.icon} aria-hidden="true">
              {step.status === "done" && "✓"}
              {step.status === "active" && "●"}
              {step.status === "pending" && "○"}
              {step.status === "error" && "!"}
            </span>
            <span className={styles.text}>
              <span className={styles.label}>{step.label}</span>
              {step.detail && (
                <span className={styles.detail}>{step.detail}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

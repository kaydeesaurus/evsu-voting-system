export type StepStatus = "pending" | "active" | "done" | "error";

export interface FaceScanStep {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string;
}

type Flow = "enroll" | "verify";

const ENROLL_IDS = ["camera", "capture", "upload", "processing", "done"] as const;
const VERIFY_IDS = ["camera", "capture", "upload", "matching", "done"] as const;

const LABELS: Record<string, string> = {
  camera: "Open webcam",
  capture: "Capture face photos",
  upload: "Upload to server",
  processing: "Detect face & save template",
  matching: "Match with registered face",
  done: "Complete",
};

/** Maps current phase → index of the active step (0-based). */
function activeIndex(phase: string, flow: Flow): number {
  switch (phase) {
    case "camera_loading":
    case "camera_ready":
      return 0;
    case "capturing":
      return 1;
    case "uploading":
      return 2;
    case "processing":
      return 3;
    case "matching":
      return 3;
    case "done":
      return flow === "enroll" ? 4 : 4;
    case "error":
      return -1;
    default:
      return 0;
  }
}

export function buildFaceScanSteps(
  flow: Flow,
  phase: string,
  options?: {
    captureIndex?: number;
    captureTotal?: number;
    errorStepId?: string;
  }
): FaceScanStep[] {
  const ids = flow === "enroll" ? ENROLL_IDS : VERIFY_IDS;
  const active = activeIndex(phase, flow);
  const { captureIndex = 0, captureTotal = 3, errorStepId } = options ?? {};

  return ids.map((id, index) => {
    let status: StepStatus = "pending";
    if (phase === "done") status = "done";
    else if (phase === "error" && id === errorStepId) status = "error";
    else if (index < active) status = "done";
    else if (index === active) status = "active";

    let detail: string | undefined;
    if (status === "active" && id === "capture" && phase === "capturing") {
      detail = `Photo ${captureIndex} of ${captureTotal}`;
    }
    if (status === "active" && id === "upload" && phase === "uploading") {
      detail = "Sending images securely…";
    }
    if (status === "active" && (id === "processing" || id === "matching")) {
      detail = "This may take 30–90 sec the first time (AI model load)";
    }

    return {
      id,
      label: LABELS[id] ?? id,
      status,
      detail,
    };
  });
}

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { notifyWarning } from "../../../shared/components/Notifications";
import { isFaceScanDisabled } from "../constants";
import { useFaceScanVoter } from "./FaceScanVoterProvider";
import FaceScanStepProgress from "./components/FaceScanStepProgress";
import { buildFaceScanSteps } from "./faceScanProgress";
import type { ReactNode } from "react";

/**
 * Inner guard on /voter/voting — must arrive via Participate after face verify.
 */
export default function FaceScanVotingRouteGuard({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { status, loading, refreshStatus } = useFaceScanVoter();

  useEffect(() => {
    void refreshStatus(true);
  }, [refreshStatus]);

  useEffect(() => {
    if (loading || isFaceScanDisabled()) return;
    if (status?.enabled && !status.verified) {
      notifyWarning(
        "Face scan required",
        "Use Participate on the dashboard and complete face scan first."
      );
      navigate("/voter/dashboard", { replace: true });
    }
  }, [loading, status, navigate]);

  if (loading && !status) {
    return (
      <FaceScanStepProgress
        title="Checking voting access"
        steps={buildFaceScanSteps("verify", "camera_loading")}
      />
    );
  }

  if (status?.enabled && !status.verified) {
    return null;
  }

  return <>{children}</>;
}

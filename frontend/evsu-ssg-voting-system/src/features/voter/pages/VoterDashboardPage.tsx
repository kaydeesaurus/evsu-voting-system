import { Link } from "react-router-dom";
import ElectionCard from "../components/ElectionCard";
import { useFaceScanStatus } from "../face_scan/hooks/useFaceScanStatus";
import { useActivatedElection } from "../hooks/useActivatedElection";
import { useVoteStatus } from "../hooks/useVoteStatus";
import styles from "./VotersDashboardPage.module.css";

export default function VotersDashboardPage() {
  const { election, loading, error, reload } = useActivatedElection();
  const { status: faceStatus } = useFaceScanStatus();
  const { status: voteStatus } = useVoteStatus(election?.id ?? null);

  const needsEnroll =
    faceStatus?.enabled && !faceStatus.enrolled;

  return (
    <div className={styles.container}>
      {needsEnroll && (
        <div className={styles.enrollBanner}>
          <span>
            Register your face scan once before you can vote (webcam required).
          </span>
          <Link to="/voter/enroll-face">Register face scan →</Link>
        </div>
      )}

      <span className={styles.sectionLabel}>Active election</span>

      {error && !loading && !election ? (
        <div className={styles.stateMessage}>
          <p>{error}</p>
          <button type="button" onClick={reload} className={styles.retryBtn}>
            Try again
          </button>
        </div>
      ) : (
        <ElectionCard
          election={election}
          loading={loading}
          disabled={!election}
          hasVoted={voteStatus?.has_voted ?? false}
          votedAt={voteStatus?.submitted_at ?? null}
        />
      )}
    </div>
  );
}

import styles from "./OnBackgroundElectionBox.module.css";
import { useBackgroundElection } from "../../shared/hooks/useBackgroundElection";

export default function OnBackgroundElectionBox() {
  const { backgroundElection: election, loading, error } = useBackgroundElection();

  // --- States ---
  if (loading) {
    return <div style={{ textAlign: "center" }}>Loading background election...</div>;
  }

  if (error) {
    return <div style={{ textAlign: "center", color: "red" }}>{error}</div>;
  }

  if (!election) {
    return <div style={{ textAlign: "center" }}>No background election</div>;
  }

  // --- Format dates ---
  const formattedStart =
    typeof election.startDate === "string"
      ? new Date(election.startDate).toDateString()
      : election.startDate.toDateString();

  const formattedEnd =
    typeof election.endDate === "string"
      ? new Date(election.endDate).toDateString()
      : election.endDate.toDateString();

  return (
    <div className={styles.box}>
      <span className={styles.sectionLabel}>ON BACKGROUND</span>

      <div className={styles.row}>
        <div className={styles.info}>
          <span className={styles.title}>{election.title}</span>
          <span className={styles.duration}>
            {formattedStart} — {formattedEnd}
          </span>
        </div>
      </div>
    </div>
  );
}
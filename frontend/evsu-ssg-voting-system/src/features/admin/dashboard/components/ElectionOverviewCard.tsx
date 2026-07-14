import { Link } from "react-router-dom";
import { formatDateRange } from "../../../../shared/utils/formatDate";
import type { DashboardElection } from "../api/dashboardApi";
import styles from "./ElectionOverviewCard.module.css";

interface ElectionOverviewCardProps {
  activated: DashboardElection | null;
  background: DashboardElection | null;
  loading?: boolean;
}

export default function ElectionOverviewCard({
  activated,
  background,
  loading,
}: ElectionOverviewCardProps) {
  if (loading) {
    return (
      <div className={styles.box}>
        <p className={styles.hint}>Loading election status…</p>
      </div>
    );
  }

  const votingOpen = Boolean(activated?.is_activated);

  return (
    <div className={`${styles.box} ${votingOpen ? styles.boxActive : ""}`}>
      <span className={styles.sectionLabel}>Election status</span>
      <div className={styles.grid}>
        <div className={styles.block}>
          <span className={styles.label}>Voting (activated)</span>
          {activated ? (
            <>
              <strong className={styles.title}>{activated.title}</strong>
              <span
                className={`${styles.badge} ${
                  votingOpen ? styles.badgeOpen : styles.badgeClosed
                }`}
              >
                {votingOpen ? "Open" : "Closed"}
              </span>
              <span className={styles.meta}>
                {formatDateRange(activated.start_time, activated.end_time)}
              </span>
            </>
          ) : (
            <p className={styles.empty}>No election is open for voting.</p>
          )}
        </div>

        <div className={styles.block}>
          <span className={styles.label}>Background (ballot setup)</span>
          {background ? (
            <>
              <strong className={styles.title}>{background.title}</strong>
              <span className={styles.meta}>
                Candidates and positions are managed against this election.
              </span>
            </>
          ) : (
            <p className={styles.empty}>No background election set.</p>
          )}
        </div>
      </div>

      <p className={styles.footer}>
        Open or end voting from{" "}
        <Link to="/admin/elections" className={styles.link}>
          Elections
        </Link>
        .
      </p>
    </div>
  );
}

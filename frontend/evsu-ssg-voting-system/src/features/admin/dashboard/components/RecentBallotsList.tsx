import type { VoterTimelineRow } from "../api/dashboardApi";
import styles from "./RecentBallotsList.module.css";

interface RecentBallotsListProps {
  rows: VoterTimelineRow[];
  loading: boolean;
}

export default function RecentBallotsList({
  rows,
  loading,
}: RecentBallotsListProps) {
  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Loading voter timeline…</p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>No ballots submitted yet.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th}>Time</th>
            <th className={styles.th}>Voter</th>
            <th className={styles.th}>Election</th>
            <th className={styles.th}>Choices</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={styles.row}>
              <td className={styles.td}>
                {new Date(row.submitted_at).toLocaleString()}
              </td>
              <td className={`${styles.td} ${styles.tdName}`}>
                {row.voter_username}
              </td>
              <td className={styles.td}>{row.election_title}</td>
              <td className={styles.td}>{row.choices_count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

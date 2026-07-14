import type { FaceLogRow } from "../api/faceLogApi";
import styles from "./FaceLogsList.module.css";

interface FaceLogsListProps {
  rows: FaceLogRow[];
  loading: boolean;
  error: string | null;
}

export default function FaceLogsList({ rows, loading, error }: FaceLogsListProps) {
  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Loading face scan logs…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>{error}</p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>No verification attempts yet.</p>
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
            <th className={styles.th}>Result</th>
            <th className={styles.th}>Confidence</th>
            <th className={styles.th}>Distance</th>
            <th className={styles.th}>IP</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={styles.row}>
              <td className={styles.td}>
                {new Date(row.created_at).toLocaleString()}
              </td>
              <td className={`${styles.td} ${styles.tdName}`}>
                {row.voter_username}
              </td>
              <td className={styles.td}>
                <span
                  className={`${styles.badge} ${
                    row.success ? styles.badgeOk : styles.badgeFail
                  }`}
                >
                  {row.success ? "pass" : "fail"}
                </span>
              </td>
              <td className={styles.td}>
                {row.confidence_score != null
                  ? `${(row.confidence_score * 100).toFixed(1)}%`
                  : "—"}
              </td>
              <td className={styles.td}>
                {row.distance != null ? row.distance.toFixed(4) : "—"}
              </td>
              <td className={styles.td}>{row.ip_address ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

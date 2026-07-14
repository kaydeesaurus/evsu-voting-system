import type { VotingAuditRow } from "../api/votingAuditApi";
import styles from "./VotingAuditList.module.css";

interface VotingAuditListProps {
  rows: VotingAuditRow[];
  loading: boolean;
  error: string | null;
}

function formatAction(action: string): string {
  return action.replace(/_/g, " ");
}

export default function VotingAuditList({
  rows,
  loading,
  error,
}: VotingAuditListProps) {
  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Loading voting audit logs…</p>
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
        <p className={styles.empty}>No voting audit events yet.</p>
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
            <th className={styles.th}>Action</th>
            <th className={styles.th}>Result</th>
            <th className={styles.th}>Message</th>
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
              <td className={styles.td}>{row.election_title ?? "—"}</td>
              <td className={styles.td}>{formatAction(row.action)}</td>
              <td className={styles.td}>
                <span
                  className={`${styles.badge} ${
                    row.success ? styles.badgeOk : styles.badgeFail
                  }`}
                >
                  {row.success ? "ok" : "fail"}
                </span>
              </td>
              <td className={`${styles.td} ${styles.tdMessage}`}>
                {row.message || "—"}
                {row.metadata?.choices &&
                Array.isArray(row.metadata.choices) &&
                row.metadata.choices.length > 0 ? (
                  <span className={styles.metaHint}>
                    {" "}
                    ({row.metadata.choices.length} choice
                    {row.metadata.choices.length === 1 ? "" : "s"} in metadata)
                  </span>
                ) : null}
              </td>
              <td className={styles.td}>{row.ip_address ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

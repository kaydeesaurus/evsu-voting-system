import CustomPagination from "../../../../shared/components/CustomPagination";
import type { VoteLogRow } from "../api/votesLogApi";
import styles from "./VoteLogsList.module.css";

function truncateHash(value: string, head = 10, tail = 6): string {
  if (!value) return "—";
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

function statusClass(status: string): string {
  if (status === "confirmed") return styles.badgeConfirmed;
  if (status === "failed") return styles.badgeFailed;
  return styles.badgePending;
}

interface VoteLogsListProps {
  rows: VoteLogRow[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function VoteLogsList({
  rows,
  loading,
  error,
  page,
  totalPages,
  onPageChange,
}: VoteLogsListProps) {
  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Loading vote logs…</p>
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
        <p className={styles.empty}>No votes recorded yet.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th}>Recorded At</th>
            <th className={styles.th}>Voter</th>
            <th className={styles.th}>Election</th>
            <th className={styles.th}>Position</th>
            <th className={styles.th}>Candidate</th>
            <th className={styles.th}>Chain Status</th>
            <th className={styles.th}>Tx Hash</th>
            <th className={styles.th}>Vote Hash</th>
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
              <td className={styles.td}>{row.election_title}</td>
              <td className={styles.td}>{row.position_name}</td>
              <td className={`${styles.td} ${styles.tdName}`}>
                {row.candidate_name}
              </td>
              <td className={styles.td}>
                <span
                  className={`${styles.badge} ${statusClass(row.blockchain_status)}`}
                >
                  {row.blockchain_status}
                </span>
              </td>
              <td
                className={`${styles.td} ${styles.tdMono}`}
                title={row.blockchain_tx_hash || undefined}
              >
                {truncateHash(row.blockchain_tx_hash)}
              </td>
              <td
                className={`${styles.td} ${styles.tdMono}`}
                title={row.vote_hash || undefined}
              >
                {truncateHash(row.vote_hash)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <CustomPagination
            value={page}
            total={totalPages}
            onChange={onPageChange}
            color="#800000"
          />
        </div>
      )}
    </div>
  );
}

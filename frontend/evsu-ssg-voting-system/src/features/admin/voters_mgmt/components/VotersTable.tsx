import type { Voter } from "../api/voters_mgmtApi";
import {
  formatVoterName,
  isProgramConfirmed,
  voterInitials,
} from "../utils/voterDisplay";
import styles from "./VotersTable.module.css";

interface VotersTableProps {
  voters: Voter[];
  loading: boolean;
  error: string | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
}

export default function VotersTable({
  voters,
  loading,
  error,
  selectedId,
  onSelect,
}: VotersTableProps) {
  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Loading voters…</p>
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

  if (voters.length === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>No voters match your search or filters.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th}>Student ID</th>
            <th className={styles.th}>Name</th>
            <th className={styles.th}>Program</th>
            <th className={styles.th}>College</th>
            <th className={styles.th}>Email</th>
            <th className={styles.th}>Program confirmed</th>
            <th className={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {voters.map((voter) => {
            const confirmed = isProgramConfirmed(voter);
            const isSelected = voter.id === selectedId;
            return (
              <tr
                key={voter.id}
                className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                onClick={() => onSelect(voter.id)}
              >
                <td className={styles.td}>{voter.username}</td>
                <td className={styles.td}>
                  <div className={styles.nameCell}>
                    <span className={styles.initials} aria-hidden>
                      {voterInitials(voter)}
                    </span>
                    <span className={styles.nameText}>
                      {formatVoterName(voter)}
                    </span>
                  </div>
                </td>
                <td className={styles.td}>{voter.program ?? "—"}</td>
                <td className={styles.td}>{voter.college ?? "—"}</td>
                <td className={styles.td}>{voter.email}</td>
                <td className={styles.td}>
                  <span
                    className={`${styles.badge} ${
                      confirmed ? styles.badgeOk : styles.badgeMuted
                    }`}
                  >
                    {confirmed ? "Yes" : "No"}
                  </span>
                </td>
                <td className={styles.td}>
                  <span
                    className={`${styles.badge} ${
                      voter.is_active ? styles.badgeOk : styles.badgeFail
                    }`}
                  >
                    {voter.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.footer}>
        Showing up to {voters.length} voter{voters.length === 1 ? "" : "s"}.
      </p>
    </div>
  );
}

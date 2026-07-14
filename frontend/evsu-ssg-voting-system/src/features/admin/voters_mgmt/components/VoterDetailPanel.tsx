import type { Voter } from "../api/voters_mgmtApi";
import {
  formatVoterName,
  isProgramConfirmed,
  voterInitials,
} from "../utils/voterDisplay";
import styles from "./VoterDetailPanel.module.css";

interface VoterDetailPanelProps {
  voter: Voter | null;
}

export default function VoterDetailPanel({ voter }: VoterDetailPanelProps) {
  if (!voter) {
    return (
      <div className={styles.panel}>
        <p className={styles.placeholder}>
          Select a voter from the table to view full details.
        </p>
      </div>
    );
  }

  const confirmed = isProgramConfirmed(voter);

  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <span className={styles.initials}>{voterInitials(voter)}</span>
        <div>
          <h2 className={styles.name}>{formatVoterName(voter)}</h2>
          <span className={styles.idBadge}>{voter.username}</span>
        </div>
      </div>

      <dl className={styles.grid}>
        <div>
          <dt>Email</dt>
          <dd>{voter.email}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{voter.role}</dd>
        </div>
        <div>
          <dt>Program</dt>
          <dd>{voter.program ?? "Not set"}</dd>
        </div>
        <div>
          <dt>College</dt>
          <dd>{voter.college ?? "—"}</dd>
        </div>
        <div>
          <dt>Program confirmed</dt>
          <dd>{confirmed ? "Yes" : "No"}</dd>
        </div>
        <div>
          <dt>Account status</dt>
          <dd>{voter.is_active ? "Active" : "Inactive"}</dd>
        </div>
      </dl>
    </div>
  );
}

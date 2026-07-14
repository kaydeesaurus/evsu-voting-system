import PrimaryButton from "../../../../shared/components/PrimaryButton";
import {
  notifyApiError,
  notifySuccess,
} from "../../../../shared/components/Notifications";
import { useConfirm } from "../../../../shared/context/ConfirmProvider";
import { formatDateRange } from "../../../../shared/utils/formatDate";
import type { Election } from "../api/electionsApi";
import styles from "./ActivatedVotingBox.module.css";

interface ActivatedVotingBoxProps {
  election: Election | null;
  loading?: boolean;
  onActivate?: (id: number) => Promise<unknown>;
  onDeactivate?: (id: number) => Promise<unknown>;
  elections?: Election[];
}

export default function ActivatedVotingBox({
  election,
  loading = false,
  onActivate,
  onDeactivate,
  elections = [],
}: ActivatedVotingBoxProps) {
  const confirm = useConfirm();

  const handleEndVoting = async () => {
    if (!election || !onDeactivate) return;
    const ok = await confirm({
      title: "End voting",
      message: `End voting for "${election.title}"? Voters will no longer be able to submit ballots.`,
      confirmLabel: "End voting",
      confirmColor: "#b45309",
    });
    if (!ok) return;
    try {
      await onDeactivate(election.id);
      notifySuccess(
        "Voting ended",
        `"${election.title}" is no longer open for voting.`
      );
    } catch (err: unknown) {
      notifyApiError(err, "Failed to end voting", "Try again.");
    }
  };

  const handleActivate = async (id: number) => {
    if (!onActivate) return;
    const target = elections.find((e) => e.id === id);
    const ok = await confirm({
      title: "Open voting",
      message: `Open voting for "${target?.title ?? "this election"}"? Other activated elections will be closed.`,
      confirmLabel: "Open voting",
    });
    if (!ok) return;
    try {
      await onActivate(id);
      notifySuccess(
        "Voting opened",
        "Voters can now participate and cast ballots."
      );
    } catch (err: unknown) {
      notifyApiError(err, "Failed to activate", "Try again.");
    }
  };

  if (loading) {
    return (
      <div className={styles.box}>
        <p className={styles.hint}>Loading voting status…</p>
      </div>
    );
  }

  if (election?.isActivated) {
    return (
      <div className={`${styles.box} ${styles.boxActive}`}>
        <span className={styles.sectionLabel}>Voting open — admin control</span>
        <div className={styles.row}>
          <div className={styles.info}>
            <span className={styles.title}>{election.title}</span>
            <span className={styles.duration}>
              {formatDateRange(election.startDate, election.endDate)}
            </span>
            <span className={styles.hint}>
              Voters see this election on their dashboard. Click{" "}
              <strong>End voting</strong> below when the poll is closed (dates on
              the card are display-only).
            </span>
          </div>
          <div className={styles.actions}>
            <PrimaryButton
              text="End voting"
              onClick={() => void handleEndVoting()}
              color="#b45309"
            />
          </div>
        </div>
      </div>
    );
  }

  const candidates = elections.filter((e) => !e.isActivated);

  return (
    <div className={styles.box}>
      <span className={styles.sectionLabel}>Voting control</span>
      <p className={styles.hint}>
        No election is open for voting right now. Open voting for one election
        below, or use <strong>Open voting</strong> in the table.
      </p>
      {candidates.length === 0 ? (
        <p className={styles.empty}>
          Create an election first (button at the top of this page).
        </p>
      ) : (
        onActivate && (
          <div className={styles.quickActivate}>
            {candidates.slice(0, 5).map((e) => (
              <PrimaryButton
                key={e.id}
                text={`Open voting: ${e.title}`}
                onClick={() => void handleActivate(e.id)}
                color="maroon"
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}

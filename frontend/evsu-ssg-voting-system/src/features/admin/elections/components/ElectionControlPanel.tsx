import PrimaryButton from "../../../../shared/components/PrimaryButton";
import {
  notifyApiError,
  notifySuccess,
} from "../../../../shared/components/Notifications";
import { useConfirm } from "../../../../shared/context/ConfirmProvider";
import { formatDateRange } from "../../../../shared/utils/formatDate";
import type { Election } from "../api/electionsApi";
import styles from "./ElectionControlPanel.module.css";

interface ElectionControlPanelProps {
  activatedElection: Election | null;
  backgroundElection: Election | null;
  elections?: Election[];
  loading?: boolean;
  onActivate?: (id: number) => Promise<unknown>;
  onDeactivate?: (id: number) => Promise<unknown>;
}

export default function ElectionControlPanel({
  activatedElection,
  backgroundElection,
  elections = [],
  loading = false,
  onActivate,
  onDeactivate,
}: ElectionControlPanelProps) {
  const confirm = useConfirm();

  const handleEndVoting = async () => {
    if (!activatedElection?.isActivated || !onDeactivate) return;
    const ok = await confirm({
      title: "End voting",
      message: `End voting for "${activatedElection.title}"? Voters will no longer be able to submit ballots.`,
      confirmLabel: "End voting",
      confirmColor: "#b45309",
    });
    if (!ok) return;
    try {
      await onDeactivate(activatedElection.id);
      notifySuccess(
        "Voting ended",
        `"${activatedElection.title}" is no longer open for voting.`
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
        <p className={styles.hint}>Loading election control…</p>
      </div>
    );
  }

  const votingOpen = Boolean(activatedElection?.isActivated);
  const candidates = elections.filter((e) => !e.isActivated);

  return (
    <div className={`${styles.box} ${votingOpen ? styles.boxActive : ""}`}>
      <span className={styles.cardLabel}>Election control</span>

      <div className={styles.grid}>
        <section
          className={`${styles.column} ${votingOpen ? styles.columnActive : ""}`}
        >
          <span className={styles.sectionLabel}>
            {votingOpen ? "Voting open — admin control" : "Voting control"}
          </span>

          {votingOpen && activatedElection ? (
            <>
              <span className={styles.title}>{activatedElection.title}</span>
              <span className={styles.duration}>
                {formatDateRange(
                  activatedElection.startDate,
                  activatedElection.endDate
                )}
              </span>
              <p className={styles.hint}>
                Voters see this election on their dashboard. Click{" "}
                <strong>End voting</strong> when the poll is closed (dates are
                display-only).
              </p>
              <div className={styles.columnAction}>
                <PrimaryButton
                  text="End voting"
                  onClick={() => void handleEndVoting()}
                  color="#b45309"
                />
              </div>
            </>
          ) : (
            <>
              <p className={styles.hint}>
                No election is open for voting. Open one below or use{" "}
                <strong>Open voting</strong> in the table.
              </p>
              {candidates.length === 0 ? (
                <p className={styles.empty}>
                  Create an election first (button at the top of this page).
                </p>
              ) : (
                onActivate && (
                  <div className={styles.quickActivate}>
                    {candidates.slice(0, 3).map((e) => (
                      <PrimaryButton
                        key={e.id}
                        text={`Open: ${e.title}`}
                        onClick={() => void handleActivate(e.id)}
                        color="maroon"
                      />
                    ))}
                  </div>
                )
              )}
            </>
          )}
        </section>

        <div className={styles.divider} aria-hidden />

        <section className={styles.column}>
          <span className={styles.sectionLabel}>On background</span>

          {backgroundElection ? (
            <>
              <span className={styles.title}>{backgroundElection.title}</span>
              <span className={styles.duration}>
                {formatDateRange(
                  backgroundElection.startDate,
                  backgroundElection.endDate
                )}
              </span>
              <p className={styles.hint}>
                Candidates and ballot positions are managed against this
                election. Set background from the elections table below.
              </p>
            </>
          ) : (
            <p className={styles.empty}>
              No background election. Use <strong>Set as background</strong> in
              the table below.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

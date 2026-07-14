import { useState } from "react";
import { useBackgroundElection } from "../../shared/hooks/useBackgroundElection";
import { notifyApiError, notifySuccess } from "../../../../shared/components/Notifications";
import { useConfirm } from "../../../../shared/context/ConfirmProvider";
import CustomModal from "../../../../shared/components/CustomModal";
import CustomMenu, { type MenuItem } from "../../../../shared/components/CustomMenu";
import OutlineButton from "../../../../shared/components/OutlineButton";
import type { ElectionPosition } from "../api/electionPositionApi";
import { useElectionPositions } from "../hooks/useElectionPositions";
import AddElectionPositionForm from "./AddElectionPositionForm";
import EditElectionPositionForm from "./EditElectionPositionForm";
import styles from "./ElectionBallotPanel.module.css";

export default function ElectionBallotPanel() {
  const { election_id, loading: bgLoading, error: bgError } =
    useBackgroundElection();

  const {
    items,
    loading,
    error,
    addToBallot,
    updateMaxVotes,
    removeFromBallot,
  } = useElectionPositions(election_id);

  const [addOpen, setAddOpen] = useState(false);
  const [editRow, setEditRow] = useState<ElectionPosition | null>(null);
  const confirm = useConfirm();

  if (bgLoading) {
    return (
      <div className={styles.panel}>
        <p className={styles.state}>Loading election…</p>
      </div>
    );
  }

  if (bgError || !election_id) {
    return null;
  }

  const existingPositionIds = items.map((row) => row.position);

  const handleRemove = async (row: ElectionPosition) => {
    const ok = await confirm({
      title: "Remove from ballot",
      message: `Remove "${row.position_name}" from this election ballot?`,
      confirmLabel: "Remove",
      confirmColor: "#b42318",
    });
    if (!ok) return;
    try {
      await removeFromBallot(row.id);
      notifySuccess("Removed", `"${row.position_name}" was removed from the ballot.`);
    } catch (err: unknown) {
      notifyApiError(err, "Remove failed", "Failed to remove position.");
    }
  };

  return (
    <>
      <div className={styles.panel}>
        <div className={styles.headerRow}>
          <div className={styles.textBlock}>
            <span className={styles.sectionLabel}>Ballot positions</span>
            <p className={styles.subtitle}>
              Positions on this election&apos;s ballot and max votes per position.
            </p>
          </div>
          <OutlineButton
            text="Add to ballot"
            color="maroon"
            onClick={() => setAddOpen(true)}
          />
        </div>

        {loading && <p className={styles.state}>Loading ballot…</p>}
        {error && <p className={`${styles.state} ${styles.stateError}`}>{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p className={styles.state}>
            No positions on this ballot yet. Add one to set max votes before
            candidates vote.
          </p>
        )}

        {!loading && items.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr className={styles.headerRowTable}>
                  <th className={styles.th}>Position</th>
                  <th className={styles.th}>Max votes</th>
                  <th className={`${styles.th} ${styles.thActions}`} />
                </tr>
              </thead>
              <tbody>
                {items.map((row) => {
                  const menuItems: MenuItem[] = [
                    {
                      label: "Edit max votes",
                      onClick: () => setEditRow(row),
                    },
                    {
                      label: "Remove from ballot",
                      color: "red",
                      onClick: () => handleRemove(row),
                    },
                  ];

                  return (
                    <tr key={row.id} className={styles.row}>
                      <td className={styles.td}>
                        <span className={styles.positionName}>
                          {row.position_name}
                        </span>
                      </td>
                      <td className={styles.td}>{row.max_votes}</td>
                      <td className={styles.td}>
                        <CustomMenu items={menuItems} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomModal
        opened={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add position to ballot"
      >
        <AddElectionPositionForm
          existingPositionIds={existingPositionIds}
          onSubmit={addToBallot}
          onClose={() => setAddOpen(false)}
        />
      </CustomModal>

      <CustomModal
        opened={editRow != null}
        onClose={() => setEditRow(null)}
        title="Edit max votes"
      >
        {editRow && (
          <EditElectionPositionForm
            row={editRow}
            onSubmit={(maxVotes) => updateMaxVotes(editRow.id, maxVotes)}
            onClose={() => setEditRow(null)}
          />
        )}
      </CustomModal>
    </>
  );
}

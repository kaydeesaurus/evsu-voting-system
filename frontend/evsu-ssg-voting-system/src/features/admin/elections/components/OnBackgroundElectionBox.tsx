import styles from "./OnBackgroundElectionBox.module.css";
import CustomMenu, { type MenuItem } from "../../../../shared/components/CustomMenu";
import CustomModal from "../../../../shared/components/CustomModal";
import { useState } from "react";
import type { Election } from "../api/electionsApi";

interface OnBackgroundElectionBoxProps {
  election: Election | null;
  loading?: boolean;
  error?: string | null;

  // optional actions (from parent)
  onActivate?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export default function OnBackgroundElectionBox({
  election,
  loading = false,
  error = null,
  onActivate,
}: OnBackgroundElectionBoxProps) {
  const [modalOpen, setModalOpen] = useState(false);

  // --- Handle loading / error / empty states ---
  if (loading) {
    return <div style={{ textAlign: "center" }}>Loading background election...</div>;
  }

  if (error) {
    return <div style={{ textAlign: "center", color: "red" }}>{error}</div>;
  }

  if (!election) {
    return <div style={{ textAlign: "center" }}>No background election</div>;
  }

  // --- Format dates ---
  const formattedStart =
    typeof election.startDate === "string"
      ? new Date(election.startDate).toDateString()
      : election.startDate.toDateString();

  const formattedEnd =
    typeof election.endDate === "string"
      ? new Date(election.endDate).toDateString()
      : election.endDate.toDateString();

  // --- Menu actions ---
  const menuItems: MenuItem[] = [
    {
      label: "Activate",
      color: "green",
      onClick: () => onActivate?.(election.id),
    },
    {
      label: "Edit",
      onClick: () => setModalOpen(true),
    }
  ];

  return (
    <>
      <div className={styles.box}>
        <span className={styles.sectionLabel}>ON BACKGROUND</span>

        <div className={styles.row}>
          <div className={styles.info}>
            <span className={styles.title}>{election.title}</span>
            <span className={styles.duration}>
              {formattedStart} — {formattedEnd}
            </span>
          </div>
          <div className={styles.action}>
            <CustomMenu items={menuItems} />
          </div>
        </div>
      </div>

      <CustomModal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Edit Election"
      >
        <div>
          <p>Edit form for "{election.title}"</p>
        </div>
      </CustomModal>
    </>
  );
}

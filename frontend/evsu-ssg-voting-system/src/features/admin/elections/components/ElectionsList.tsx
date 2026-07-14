import { useState } from "react";
import CustomMenu, { type MenuItem } from "../../../../shared/components/CustomMenu";
import CustomModal from "../../../../shared/components/CustomModal";
import CustomPagination from "../../../../shared/components/CustomPagination";
import EditElectionForm from "./EditElectionForm";
import styles from "./ElectionsList.module.css";
import type { Election } from "../api/electionsApi";
import { formatDate } from "../../../../shared/utils/formatDate";

interface ElectionsListProps {
  elections: Election[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  page: number;
  totalPages: number;
  onNext: () => void;
  onPrev: () => void;
  onEditElection: (id: number, data: Partial<Election>) => Promise<Election>;
  onDeleteElection: (id: number) => Promise<void>;
  onActivateElection: (id: number) => Promise<Election>;
  onDeactivateElection: (id: number) => Promise<Election>;
  onSetBackground: (id: number) => Promise<Election>;
}

export default function ElectionsList({
  elections,
  loading,
  error,
  page,
  totalPages,
  onNext,
  onPrev,
  onDeleteElection,
  onActivateElection,
  onDeactivateElection,
  onRefresh,
  onEditElection,
  onSetBackground,
}: ElectionsListProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingElection, setEditingElection] = useState<Election | null>(null);

  // handle opening edit modal
  const handleEdit = (election: Election) => {
    setEditingElection(election);
    setModalOpen(true);
  };

  const handleEditElection = async (data: {
    id: number;
    title: string;
    startDate: Date | null;
    endDate: Date | null;
  }) => {
    await onEditElection(data.id, {
      title: data.title,
      startDate: data.startDate!,
      endDate: data.endDate!,
    });

    setModalOpen(false);

    onRefresh();
  };

  if (loading) return <div className={styles.emptyState}>Loading elections…</div>;
  if (error) return <div className={styles.emptyState}>Error: {error}</div>;

  if (elections.length === 0) {
    return (
      <div className={styles.emptyState}>
        No elections yet. Use <strong>Create Election</strong> at the top of this
        page.
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerRow}>
        <div className={`${styles.col} ${styles.colTitle}`}>Title</div>
        <div className={`${styles.col} ${styles.colDuration}`}>Duration</div>
        <div className={`${styles.col} ${styles.colCreatedBy}`}>Created By</div>
        <div className={`${styles.col} ${styles.colCreatedAt}`}>Created At</div>
        <div className={`${styles.col} ${styles.colActions}`}></div>
      </div>

      {/* Rows */}
      {elections.map((election) => {
        const formattedStart = formatDate(election.startDate);
        const formattedEnd = formatDate(election.endDate);
        const formattedCreatedAt = formatDate(election.createdAt);

        const isOpen = Boolean(election.isActivated);

        const menuItems: MenuItem[] = [
          ...(isOpen
            ? [
                {
                  label: "End voting",
                  color: "orange",
                  onClick: () => onDeactivateElection(election.id),
                },
              ]
            : [
                {
                  label: "Activate (open voting)",
                  color: "green",
                  onClick: () => onActivateElection(election.id),
                },
              ]),
          {
            label: "Set as background",
            onClick: () => onSetBackground(election.id),
          },
          {
            label: "Edit",
            onClick: () => handleEdit(election),
          },
          {
            label: "Delete",
            color: "red",
            onClick: () => onDeleteElection(election.id),
          },
        ];

        return (
          <div key={election.id} className={styles.row}>
            <div className={`${styles.col} ${styles.colTitle}`}>
              {election.title}
              {election.isActivated && (
                <span className={styles.liveBadge}>Voting open</span>
              )}
            </div>
            <div className={`${styles.col} ${styles.colDuration}`}>
              {formattedStart} — {formattedEnd}
            </div>
            <div className={`${styles.col} ${styles.colCreatedBy}`}>
              {election.createdBy}
            </div>
            <div className={`${styles.col} ${styles.colCreatedAt}`}>
              {formattedCreatedAt}
            </div>
            <div className={`${styles.col} ${styles.colActions}`}>
              <CustomMenu items={menuItems} />
            </div>
          </div>
        );
      })}

      {/* Pagination */}
      <div className={styles.pagination}>
        <CustomPagination
          value={page}
          total={totalPages}
          onChange={(newPage) => {
            if (newPage > page) onNext();
            else onPrev();
          }}
          color="#800000"
        />
      </div>

      {/* Edit Modal */}
      <CustomModal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Edit Election: ${editingElection?.title}`}
      >
        {editingElection && (
          <EditElectionForm
            election={editingElection}
            onClose={() => setModalOpen(false)}
            onSubmit={handleEditElection}
          />
        )}
      </CustomModal>
    </div>
  );
}
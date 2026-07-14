import { useState } from "react";
import CustomMenu, { type MenuItem } from "../../../../shared/components/CustomMenu";
import CustomModal from "../../../../shared/components/CustomModal";
import EditCandidateForm from "./EditCandidateForm";
import styles from "./CandidateList.module.css";

export interface Candidate {
  id: string;
  name: string;
  position: string;
  party: string;
}

interface CandidateListProps {
  candidates: Candidate[];

  onDelete: (candidate: Candidate) => void;

  onEdit: (candidate: Candidate) => void;

  onSave: (
    id: number,
    data: {
      position_id?: number;
      party_id?: number;
    }
  ) => Promise<unknown>;
}

export default function CandidateList({
  candidates,
  onDelete,
  onSave,
}: CandidateListProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] =
    useState<Candidate | null>(null);

  const handleEdit = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setModalOpen(true);
  };

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th}>Candidate ID</th>
            <th className={styles.th}>Candidate Name</th>
            <th className={styles.th}>Position Running For</th>
            <th className={styles.th}>Party</th>
            <th className={styles.th}></th>
          </tr>
        </thead>

        <tbody>
          {candidates.map((candidate) => {
            const menuItems: MenuItem[] = [
              {
                label: "Edit",
                onClick: () => handleEdit(candidate),
              },
              {
                label: "Delete",
                color: "red",
                onClick: () => onDelete(candidate),
              },
            ];

            return (
              <tr key={candidate.id} className={styles.row}>
                <td className={styles.td}>{candidate.id}</td>
                <td className={styles.td}>{candidate.name}</td>
                <td className={styles.td}>{candidate.position}</td>
                <td className={styles.td}>{candidate.party}</td>
                <td className={styles.td}>
                  <CustomMenu items={menuItems} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* MODAL */}
      <CustomModal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Edit Candidate: ${selectedCandidate?.name}`}
      >
        {selectedCandidate && (
          <EditCandidateForm
            candidate={selectedCandidate}
            onClose={() => setModalOpen(false)}
            onSave={onSave}
          />
        )}
      </CustomModal>
    </div>
  );
}
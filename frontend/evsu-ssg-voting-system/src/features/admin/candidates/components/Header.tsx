import { useState } from "react";
import styles from "./Header.module.css";
import { FaSquarePlus } from "react-icons/fa6";
import CustomMenu, { type MenuItem } from "../../../../shared/components/CustomMenu";
import CustomModal from "../../../../shared/components/CustomModal";

import CreatePartyForm from "./CreateParty";
import CreatePositionForm from "./CreatePosition";
import CreateCandidateForm from "./CreateCandidate";

type ModalType = "party" | "position" | "candidate" | null;

interface HeaderProps {
  onCandidateCreated?: () => void;
}

export default function Header({ onCandidateCreated }: HeaderProps) {
  const [opened, setOpened] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);

  const openModal = (type: ModalType) => {
    setModalType(type);
    setOpened(true);
  };

  const closeModal = () => {
    setOpened(false);
    setModalType(null);
  };

  const menuItems: MenuItem[] = [
    {
      label: "Candidate",
      onClick: () => openModal("candidate"),
    },
    {
      label: "Party",
      onClick: () => openModal("party"),
    },
    {
      label: "Position",
      onClick: () => openModal("position"),
    },
  ];

  const getModalTitle = () => {
    switch (modalType) {
      case "party":
        return "Create Party";
      case "position":
        return "Create Position";
      case "candidate":
        return "Create Candidate";
      default:
        return "";
    }
  };

  return (
    <>
      <div className={styles.header}>
        <div className={styles.text}>
          <h1 className={styles.title}>Candidates</h1>
          <p className={styles.subtitle}>
            Within this page, you may create, edit, delete, candidacies and related details
          </p>
        </div>

        <CustomMenu
          buttonLabel={
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FaSquarePlus />
            </div>
          }
          items={menuItems}
          color="maroon"
          width={180}
        />
      </div>

      {/* Modal */}
      <CustomModal
        opened={opened}
        onClose={closeModal}
        title={getModalTitle()}
      >
        {modalType === "party" && <CreatePartyForm />}
        {modalType === "position" && <CreatePositionForm />}
        {modalType === "candidate" && (
          <CreateCandidateForm onSuccess={onCandidateCreated} />
        )}
      </CustomModal>
    </>
  );
}
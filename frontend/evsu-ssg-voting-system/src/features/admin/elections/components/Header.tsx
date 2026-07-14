import { useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import styles from "./Header.module.css";
import { FaCheckToSlot } from "react-icons/fa6";
import CustomModal from "../../../../shared/components/CustomModal";
import CreateElectionForm from "./CreateElections"; // adjust path as needed
import '@mantine/dates/styles.css';

export default function Header() {
  const [modalOpened, setModalOpened] = useState(false);

  return (
    <div className={styles.header}>
      <div className={styles.text}>
        <h1 className={styles.title}>Elections</h1>
        <p className={styles.subtitle}>
          Create elections, open or end voter voting (activate / deactivate), and set a
          background election for candidates.
        </p>
      </div>

      {/* Primary Button triggers modal */}
      <PrimaryButton
        icon={<FaCheckToSlot />}
        text="Create Election"
        color="maroon"
        onClick={() => setModalOpened(true)}
      />

      <CustomModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title="Create New Election"
        size="lg"
      >
        <CreateElectionForm />
      </CustomModal>
    </div>
  );
}
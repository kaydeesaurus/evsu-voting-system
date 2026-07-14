import { useState } from "react";
import type { ElectionPosition } from "../api/electionPositionApi";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import styles from "./CreateForm.module.css";

interface Props {
  row: ElectionPosition;
  onSubmit: (maxVotes: number) => Promise<void>;
  onClose: () => void;
}

export default function EditElectionPositionForm({ row, onSubmit, onClose }: Props) {
  const [maxVotes, setMaxVotes] = useState(String(row.max_votes));
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    const votes = Number(maxVotes);
    if (!Number.isInteger(votes) || votes < 1) {
      setErrorMessage("Max votes must be at least 1.");
      return;
    }

    try {
      await onSubmit(votes);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update max votes."
      );
    }
  };

  return (
    <div className={styles.formContainer}>
      <p className={styles.hint}>
        Position: <strong>{row.position_name}</strong>
      </p>

      <CustomTextInput
        label="Max votes"
        type="number"
        min={1}
        value={maxVotes}
        onChange={(e) => setMaxVotes(e.currentTarget.value)}
        required
      />

      <div className={styles.buttonRow}>
        {errorMessage && (
          <span className={styles.errorText}>{errorMessage}</span>
        )}
        <PrimaryButton
          text="Save"
          color="maroon"
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
}

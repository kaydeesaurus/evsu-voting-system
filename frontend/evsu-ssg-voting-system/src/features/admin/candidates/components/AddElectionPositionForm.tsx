import { useMemo, useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import { usePositions } from "../hooks/usePosition";
import styles from "./CreateForm.module.css";

interface Props {
  existingPositionIds: number[];
  onSubmit: (positionId: number, maxVotes: number) => Promise<void>;
  onClose: () => void;
}

export default function AddElectionPositionForm({
  existingPositionIds,
  onSubmit,
  onClose,
}: Props) {
  const { positions, loading: positionsLoading } = usePositions();
  const [positionId, setPositionId] = useState<string | null>(null);
  const [maxVotes, setMaxVotes] = useState("1");
  const [errorMessage, setErrorMessage] = useState("");

  const positionOptions = useMemo(() => {
    return positions
      .filter((p) => !existingPositionIds.includes(p.id))
      .map((p) => ({
        value: String(p.id),
        label: p.name,
      }));
  }, [positions, existingPositionIds]);

  const handleSubmit = async () => {
    if (!positionId) {
      setErrorMessage("Please select a position.");
      return;
    }

    const votes = Number(maxVotes);
    if (!Number.isInteger(votes) || votes < 1) {
      setErrorMessage("Max votes must be at least 1.");
      return;
    }

    try {
      await onSubmit(Number(positionId), votes);
      onClose();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setErrorMessage(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Failed to add position to ballot."
      );
    }
  };

  return (
    <div className={styles.formContainer}>
      <p className={styles.hint}>
        Link a catalog position to this election&apos;s ballot and set how many
        candidates a voter may pick.
      </p>

      <CustomDropdown
        label="Position"
        placeholder={positionsLoading ? "Loading…" : "Select position"}
        data={positionOptions}
        value={positionId}
        onChange={setPositionId}
        searchable
        clearable
        disabled={positionOptions.length === 0}
      />

      {positionOptions.length === 0 && !positionsLoading && (
        <p className={styles.hint}>
          All positions are already on the ballot, or none exist yet. Create a
          position from the + menu first.
        </p>
      )}

      <CustomTextInput
        label="Max votes"
        placeholder="1"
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
          text="Add to ballot"
          color="maroon"
          onClick={handleSubmit}
          disabled={positionOptions.length === 0}
        />
      </div>
    </div>
  );
}

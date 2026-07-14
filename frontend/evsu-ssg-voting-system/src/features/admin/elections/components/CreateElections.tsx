import { useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import { DateTimePicker } from "@mantine/dates";
import styles from "./CreateElections.module.css";
import { useElections } from "../hooks/useElections";
import { required, minLength, maxLength, isAfter } from "../../../../shared/utils/validators";

export default function CreateElectionForm() {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // useElections hook
  const { createElection } = useElections();

  const handleSubmit = async () => {
    // Validation
    const titleError = required(title) || minLength(title, 5) || maxLength(title, 50);
    const dateError = startTime && endTime ? isAfter(startTime, endTime) : null;

    if (titleError || dateError) {
      const msg = titleError || dateError || "";
      setErrorMessage(msg);

      // Clear error after 4 seconds
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    try {
      // Use createElection from hook
      await createElection({
        title,
        startDate: startTime?.toISOString(),
        endDate: endTime?.toISOString(),
      });

      // Reset form
      setTitle("");
      setStartTime(null);
      setEndTime(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
        setTimeout(() => setErrorMessage(""), 4000);
      }
    }
  };

  return (
    <div className={styles.formContainer}>
      <CustomTextInput
        label="Election Title"
        placeholder="Enter election title"
        value={title}
        onChange={(e) => setTitle(e.currentTarget.value)}
        required
      />

      {/* Row for Start/End Time */}
      <div className={styles.dateRow}>
        <DateTimePicker
          label="Start Time"
          placeholder="Select start date and time"
          value={startTime?.toISOString() ?? null}
          onChange={(val: string | null) => setStartTime(val ? new Date(val) : null)}
          required
        />

        <DateTimePicker
          label="End Time"
          placeholder="Select end date and time"
          value={endTime?.toISOString() ?? null}
          onChange={(val: string | null) => setEndTime(val ? new Date(val) : null)}
          required
        />
      </div>

      {/* Button + inline error */}
      <div className={styles.buttonRow}>
        {errorMessage && <span className={styles.errorText}>{errorMessage}</span>}
        <PrimaryButton text="Confirm Creation" color="maroon" onClick={handleSubmit} />
      </div>
    </div>
  );
}
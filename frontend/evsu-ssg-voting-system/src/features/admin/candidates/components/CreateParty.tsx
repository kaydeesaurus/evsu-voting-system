import { useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import styles from "./CreateForm.module.css";
import {
  required,
  minLength,
  maxLength,
} from "../../../../shared/utils/validators";

import { useParties } from "../hooks/useParty";

export default function CreatePartyForm() {
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const { createParty, loading } = useParties();

  const handleSubmit = async () => {
    const nameError =
      required(name) || minLength(name, 3) || maxLength(name, 50);

    if (nameError) {
      setErrorMessage(nameError);
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    try {
      await createParty({ name });

      setName(""); // clear form on success
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to create party"
      );
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  return (
    <div className={styles.formContainer}>
      <CustomTextInput
        label="Party Name"
        placeholder="Enter party name"
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        required
      />

      <div className={styles.buttonRow}>
        {errorMessage && (
          <span className={styles.errorText}>{errorMessage}</span>
        )}

        <PrimaryButton
          text={loading ? "Creating..." : "Confirm Creation"}
          color="maroon"
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
}
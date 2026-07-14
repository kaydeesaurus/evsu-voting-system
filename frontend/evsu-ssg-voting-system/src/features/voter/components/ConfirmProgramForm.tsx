import PrimaryButton from "../../../shared/components/PrimaryButton";
import CustomDropdown from "../../../shared/components/CustomDropdown";
import { voterProfileApi } from "../api/voterProfileApi";
import { VOTER_MAROON, setProgramConfirmed } from "../constants";
import { useVoterProgramConfirm } from "../hooks/useVoterProgramConfirm";
import styles from "../pages/VoterConfirmProgramPage.module.css";

interface Props {
  onConfirmed: () => void;
}

export default function ConfirmProgramForm({ onConfirmed }: Props) {
  const {
    displayName,
    programOptions,
    programId,
    setProgramId,
    loading,
    submitting,
    setSubmitting,
    error,
    setError,
  } = useVoterProgramConfirm();

  const handleConfirm = async () => {
    if (!programId) {
      setError("Please select your program.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await voterProfileApi.confirmProgram(Number(programId));
      setProgramConfirmed(true);
      onConfirmed();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Failed to confirm program."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className={styles.state}>Loading your profile…</p>;
  }

  return (
    <>
      <div>
        <h1 className={styles.title}>Confirm your program</h1>
        <p className={styles.subtitle}>
          Select your degree program before accessing the voter dashboard.
        </p>
      </div>

      {displayName && (
        <p className={styles.userLine}>
          Signed in as <strong>{displayName}</strong>
        </p>
      )}

      <div className={styles.formFields}>
        <CustomDropdown
          label="Program"
          placeholder="Select your program"
          data={programOptions}
          value={programId}
          onChange={setProgramId}
          searchable
          clearable
        />
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.buttonRow}>
        <PrimaryButton
          text={submitting ? "Confirming…" : "Confirm & continue"}
          color={VOTER_MAROON}
          onClick={handleConfirm}
          disabled={submitting || !programId}
        />
      </div>
    </>
  );
}

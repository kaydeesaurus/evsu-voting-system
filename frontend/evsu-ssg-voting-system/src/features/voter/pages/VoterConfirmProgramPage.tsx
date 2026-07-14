import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmProgramForm from "../components/ConfirmProgramForm";
import { isFaceEnrolled, isProgramConfirmed } from "../constants";
import styles from "./VoterConfirmProgramPage.module.css";

export default function VoterConfirmProgramPage() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isProgramConfirmed()) {
      navigate(
        isFaceEnrolled() ? "/voter/dashboard" : "/voter/enroll-face",
        { replace: true }
      );
    }
  }, [navigate]);

  const handleConfirmed = () => {
    navigate("/voter/enroll-face", { replace: true });
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />
      <div className={styles.card}>
        <ConfirmProgramForm onConfirmed={handleConfirmed} />
      </div>
    </div>
  );
}

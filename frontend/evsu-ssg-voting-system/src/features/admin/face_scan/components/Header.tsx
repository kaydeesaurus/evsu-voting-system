import { useEffect, useState } from "react";
import { apiClient } from "../../../../api/client";
import AdminSectionHeader from "../../shared/AdminSectionHeader";
import styles from "./Header.module.css";

export default function Header() {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    apiClient
      .get<{ enabled: boolean }>("/face/config/")
      .then((r) => setEnabled(r.data.enabled))
      .catch(() => setEnabled(null));
  }, []);

  return (
    <>
      <AdminSectionHeader
        title="Face Scan Logs"
        subtitle="Within this page, you may view face verification attempts and match scores for audit"
      />
      {enabled === false && (
        <p className={styles.devBanner}>
          Face scan is <strong>disabled</strong> on the server (
          <code>FACE_SCAN_ENABLED=false</code> in backend <code>.env</code>).
          Voting works without face verification until you turn it back on.
        </p>
      )}
    </>
  );
}

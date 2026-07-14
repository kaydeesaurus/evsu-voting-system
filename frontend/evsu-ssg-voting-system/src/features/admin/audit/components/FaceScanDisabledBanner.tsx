import { useEffect, useState } from "react";
import { apiClient } from "../../../../api/client";
import styles from "./FaceScanDisabledBanner.module.css";

export default function FaceScanDisabledBanner() {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    apiClient
      .get<{ enabled: boolean }>("/face/config/")
      .then((r) => setEnabled(r.data.enabled))
      .catch(() => setEnabled(null));
  }, []);

  if (enabled !== false) {
    return null;
  }

  return (
    <p className={styles.devBanner}>
      Face scan is <strong>disabled</strong> on the server (
      <code>FACE_SCAN_ENABLED=false</code> in backend <code>.env</code>).
      Voting works without face verification until you turn it back on.
    </p>
  );
}

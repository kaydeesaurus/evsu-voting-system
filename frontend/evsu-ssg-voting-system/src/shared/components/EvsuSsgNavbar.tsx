import type { ReactNode } from "react";
import styles from "./EvsuSsgNavbar.module.css";

const LOGO_SRC = "/src/assets/evsu-ssg.jfif";

interface EvsuSsgNavbarProps {
  right?: ReactNode;
  /** Truncate long titles on smaller viewports (voter layout). */
  compactTitles?: boolean;
}

export default function EvsuSsgNavbar({
  right,
  compactTitles = false,
}: EvsuSsgNavbarProps) {
  return (
    <nav
      className={`${styles.navbar} ${compactTitles ? styles.compact : ""}`}
      aria-label="EVSU Supreme Student Government"
    >
      <div className={styles.brand}>
        <img src={LOGO_SRC} alt="EVSU Logo" className={styles.logo} />
        <div className={styles.titles}>
          <span className={styles.primary}>
            <span className={styles.primaryFull}>
              EVSU – SUPREME STUDENT GOVERNMENT
            </span>
            <span className={styles.primaryShort}>EVSU – SSG</span>
          </span>
          <span className={styles.secondary}>Online Voting System</span>
        </div>
      </div>
      {right ? <div className={styles.right}>{right}</div> : null}
    </nav>
  );
}

import EvsuSsgNavbar from "./EvsuSsgNavbar";
import styles from "./PublicAuthHeader.module.css";

interface PublicAuthHeaderProps {
  showAboutLink?: boolean;
}

export default function PublicAuthHeader({
  showAboutLink = false,
}: PublicAuthHeaderProps) {
  return (
    <EvsuSsgNavbar
      right={
        showAboutLink ? (
          <span className={styles.aboutLink}>About Voting System</span>
        ) : undefined
      }
    />
  );
}

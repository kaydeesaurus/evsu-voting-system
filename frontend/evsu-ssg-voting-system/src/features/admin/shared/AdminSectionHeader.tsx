import type { ReactNode } from "react";
import styles from "./AdminSectionHeader.module.css";

interface AdminSectionHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export default function AdminSectionHeader({
  title,
  subtitle,
  action,
}: AdminSectionHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      {action ?? null}
    </div>
  );
}

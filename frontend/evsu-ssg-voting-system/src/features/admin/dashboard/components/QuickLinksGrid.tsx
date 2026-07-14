import { Link } from "react-router-dom";
import {
  FaVoteYea,
  FaUsers,
  FaUserTie,
  FaFileAlt,
} from "react-icons/fa";
import styles from "./QuickLinksGrid.module.css";

const links = [
  { name: "Elections", path: "/admin/elections", icon: FaVoteYea },
  { name: "Candidates", path: "/admin/candidates", icon: FaUserTie },
  { name: "Voters", path: "/admin/voters", icon: FaUsers },
  { name: "General Logs", path: "/admin/general-logs", icon: FaFileAlt },
];

export default function QuickLinksGrid() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Quick actions</h2>
      <div className={styles.grid}>
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.path} to={item.path} className={styles.tile}>
              <span className={styles.icon}>
                <Icon />
              </span>
              <span className={styles.label}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

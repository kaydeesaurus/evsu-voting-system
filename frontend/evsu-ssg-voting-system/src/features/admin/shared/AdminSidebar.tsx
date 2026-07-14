import { FaTachometerAlt, FaVoteYea, FaUsers, FaUserTie, FaFileAlt } from "react-icons/fa"
import { NavLink } from "react-router-dom"
import type { JSX } from "react/jsx-dev-runtime"
import styles from './AdminSidebar.module.css'

interface MenuItem {
  name: string
  icon: JSX.Element
  path: string
}

const menuItems: MenuItem[] = [
  { name: "Dashboard", icon: <FaTachometerAlt />, path: "/admin/dashboard" },
  { name: "Elections", icon: <FaVoteYea />, path: "/admin/elections" },
  { name: "Voters", icon: <FaUsers />, path: "/admin/voters" },
  { name: "Candidates", icon: <FaUserTie />, path: "/admin/candidates" },
  { name: "General Logs", icon: <FaFileAlt />, path: "/admin/general-logs" }
]

export default function AdminSidebar() {
  return (
    <aside className={styles.sidebar}>
      {menuItems.map((item, i) => (
        <NavLink
          key={item.name}
          to={item.path}
          style={{ animationDelay: `${i * 0.06}s` }}
          className={({ isActive }) =>
            `${styles.item} ${isActive ? styles.active : ''}`
          }
        >
          <span className={styles.icon}>{item.icon}</span>
          <span className={styles.label}>{item.name}</span>
          <span className={styles.indicator} />
        </NavLink>
      ))}
    </aside>
  )
}
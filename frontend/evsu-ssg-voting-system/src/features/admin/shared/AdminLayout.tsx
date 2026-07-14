import { Outlet } from "react-router-dom"
import Navbar from "./AdminNavbar"
import Sidebar from "./AdminSidebar"
import styles from "./AdminLayout.module.css"

export default function AdminLayout() {
  return (
    <div className={styles.adminLayout}>
      {/* Fixed Navbar */}
      <header className={styles.adminNavbar}>
        <Navbar />
      </header>

      <div className={styles.adminBody}>
        {/* Fixed Sidebar */}
        <aside className={styles.adminSidebar}>
          <Sidebar />
        </aside>

        {/* Scrollable content */}
        <main className={styles.adminContent}> 
          <Outlet />
        </main>
      </div>
    </div>
  )
}
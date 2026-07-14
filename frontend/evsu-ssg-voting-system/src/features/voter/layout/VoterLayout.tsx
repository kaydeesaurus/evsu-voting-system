import { Outlet } from "react-router-dom"
import { FaceScanVoterProvider } from "../face_scan/FaceScanVoterProvider"
import Navbar from "./VoterNavbar"
import styles from "./VoterLayout.module.css"

export default function VoterLayout() {
  return (
    <FaceScanVoterProvider>
      <div className={styles.adminLayout}>
        <header className={styles.adminNavbar}>
          <Navbar />
        </header>

        <div className={styles.adminBody}>
          <main className={styles.adminContent}>
            <Outlet />
          </main>
        </div>
      </div>
    </FaceScanVoterProvider>
  )
}
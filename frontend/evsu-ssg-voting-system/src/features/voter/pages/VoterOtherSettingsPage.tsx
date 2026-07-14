import { Stack } from "@mantine/core";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";
import AdminSectionHeader from "../../admin/shared/AdminSectionHeader";
import AccountSettingsPanel from "../../../shared/account-settings/AccountSettingsPanel";
import styles from "./VoterOtherSettingsPage.module.css";

export default function VoterOtherSettingsPage() {
  return (
    <Stack className={styles.container}>
      <Link to="/voter/dashboard" className={styles.backLink}>
        <FaArrowLeft aria-hidden />
        Back to dashboard
      </Link>

      <AdminSectionHeader
        title="Account settings"
        subtitle="View and update your profile details and password"
      />
      <AccountSettingsPanel showAcademicInfo />
    </Stack>
  );
}

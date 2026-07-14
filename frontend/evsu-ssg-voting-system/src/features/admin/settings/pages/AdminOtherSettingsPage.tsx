import { Stack } from "@mantine/core";
import AdminSectionHeader from "../../shared/AdminSectionHeader";
import AccountSettingsPanel from "../../../../shared/account-settings/AccountSettingsPanel";
import styles from "./AdminOtherSettingsPage.module.css";

export default function AdminOtherSettingsPage() {
  return (
    <Stack className={styles.container}>
      <AdminSectionHeader
        title="Account settings"
        subtitle="View and update your profile details and password"
      />
      <AccountSettingsPanel />
    </Stack>
  );
}

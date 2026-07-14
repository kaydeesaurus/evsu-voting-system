import AppUserMenu from "../../../shared/components/AppUserMenu";
import EvsuSsgNavbar from "../../../shared/components/EvsuSsgNavbar";

export default function AdminNavbar() {
  return (
    <EvsuSsgNavbar
      right={<AppUserMenu settingsPath="/admin/other-settings" />}
    />
  );
}

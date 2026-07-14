import AppUserMenu from "../../../shared/components/AppUserMenu";
import EvsuSsgNavbar from "../../../shared/components/EvsuSsgNavbar";

export default function VoterNavbar() {
  return (
    <EvsuSsgNavbar
      compactTitles
      right={<AppUserMenu settingsPath="/voter/other-settings" />}
    />
  );
}

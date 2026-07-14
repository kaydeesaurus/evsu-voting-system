import { Loader, PasswordInput } from "@mantine/core";
import CustomTextInput from "../components/CustomTextInput";
import PrimaryButton from "../components/PrimaryButton";
import { useAccountProfile } from "./hooks/useAccountProfile";
import {
  accountInitials,
  formatAccountName,
  formatRoleLabel,
} from "./utils/accountDisplay";
import styles from "./AccountSettingsPanel.module.css";

const pillInputStyles = {
  input: {
    borderRadius: "999px",
    paddingLeft: "16px",
    paddingRight: "16px",
  },
};

interface AccountSettingsPanelProps {
  showAcademicInfo?: boolean;
}

export default function AccountSettingsPanel({
  showAcademicInfo = false,
}: AccountSettingsPanelProps) {
  const {
    user,
    profile,
    password,
    loading,
    savingProfile,
    savingPassword,
    updateProfileField,
    updatePasswordField,
    saveProfile,
    savePassword,
  } = useAccountProfile();

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void saveProfile();
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void savePassword();
  };

  if (loading) {
    return (
      <div className={styles.card}>
        <Loader size="sm" color="#800000" />
        <p className={styles.loadingText}>Loading your account…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.card}>
        <p className={styles.loadingText}>
          Could not load your account. Try refreshing the page.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.sectionTitle}>Account summary</h2>
      <div className={styles.summaryHead}>
        <span className={styles.initials}>{accountInitials(user)}</span>
        <p className={styles.summaryName}>{formatAccountName(user)}</p>
      </div>

      <dl className={styles.readOnlyGrid}>
        <div>
          <dt>Student ID</dt>
          <dd>{user.username}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{formatRoleLabel(user.role)}</dd>
        </div>
        {showAcademicInfo && (
          <>
            <div>
              <dt>Program</dt>
              <dd>{user.program_name ?? "Not set"}</dd>
            </div>
            <div>
              <dt>College</dt>
              <dd>{user.college_name ?? "—"}</dd>
            </div>
          </>
        )}
      </dl>

      <hr className={styles.sectionDivider} />

      <h2 className={styles.sectionTitle}>Profile details</h2>
      <form onSubmit={handleProfileSubmit}>
        <div className={styles.profileForm}>
          <div className={styles.nameRow}>
            <CustomTextInput
              label="First name"
              value={profile.first_name}
              onChange={(e) =>
                updateProfileField("first_name", e.currentTarget.value)
              }
              required
            />
            <CustomTextInput
              label="Middle name"
              value={profile.middle_name}
              onChange={(e) =>
                updateProfileField("middle_name", e.currentTarget.value)
              }
            />
            <CustomTextInput
              label="Last name"
              value={profile.last_name}
              onChange={(e) =>
                updateProfileField("last_name", e.currentTarget.value)
              }
              required
            />
          </div>
          <div className={styles.emailRow}>
            <CustomTextInput
              label="Email"
              type="email"
              value={profile.email}
              onChange={(e) =>
                updateProfileField("email", e.currentTarget.value)
              }
              required
            />
          </div>
        </div>
        <div className={styles.actions}>
          <PrimaryButton
            type="submit"
            text={savingProfile ? "Saving…" : "Save changes"}
            color="#800000"
            disabled={savingProfile}
          />
        </div>
      </form>

      <hr className={styles.sectionDivider} />

      <h2 className={styles.sectionTitle}>Change password</h2>
      <form onSubmit={handlePasswordSubmit}>
        <div className={styles.passwordFields}>
          <PasswordInput
            label="Current password"
            value={password.current_password}
            onChange={(e) =>
              updatePasswordField("current_password", e.currentTarget.value)
            }
            styles={pillInputStyles}
            autoComplete="current-password"
          />
          <PasswordInput
            label="New password"
            value={password.new_password}
            onChange={(e) =>
              updatePasswordField("new_password", e.currentTarget.value)
            }
            styles={pillInputStyles}
            autoComplete="new-password"
          />
          <PasswordInput
            label="Confirm new password"
            value={password.confirm_password}
            onChange={(e) =>
              updatePasswordField("confirm_password", e.currentTarget.value)
            }
            styles={pillInputStyles}
            autoComplete="new-password"
          />
        </div>
        <div className={styles.actions}>
          <PrimaryButton
            type="submit"
            text={savingPassword ? "Updating…" : "Update password"}
            color="#800000"
            disabled={savingPassword}
          />
        </div>
      </form>
    </div>
  );
}

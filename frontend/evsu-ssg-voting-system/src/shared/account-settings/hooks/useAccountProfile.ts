import { useCallback, useEffect, useState } from "react";
import {
  getMe,
  updateMe,
  PROFILE_UPDATED_EVENT,
  type AuthUserResponse,
  type MeProfileUpdatePayload,
} from "../../../features/auth/api/authApi";
import {
  notifyApiError,
  notifySuccess,
} from "../../components/Notifications";

export interface ProfileFormState {
  email: string;
  first_name: string;
  middle_name: string;
  last_name: string;
}

export interface PasswordFormState {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

const emptyProfile: ProfileFormState = {
  email: "",
  first_name: "",
  middle_name: "",
  last_name: "",
};

const emptyPassword: PasswordFormState = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function profileFromUser(user: AuthUserResponse): ProfileFormState {
  return {
    email: user.email ?? "",
    first_name: user.first_name ?? "",
    middle_name: user.middle_name ?? "",
    last_name: user.last_name ?? "",
  };
}

export function useAccountProfile() {
  const [user, setUser] = useState<AuthUserResponse | null>(null);
  const [profile, setProfile] = useState<ProfileFormState>(emptyProfile);
  const [password, setPassword] = useState<PasswordFormState>(emptyPassword);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const me = await getMe();
      setUser(me);
      setProfile(profileFromUser(me));
    } catch (err) {
      notifyApiError(err, "Could not load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateProfileField = (
    field: keyof ProfileFormState,
    value: string
  ) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const updatePasswordField = (
    field: keyof PasswordFormState,
    value: string
  ) => {
    setPassword((prev) => ({ ...prev, [field]: value }));
  };

  const saveProfile = async () => {
    if (!profile.email.trim()) {
      notifyApiError(
        { response: { data: { email: ["Email is required."] } } },
        "Validation error",
        "Email is required."
      );
      return;
    }
    if (!profile.first_name.trim() || !profile.last_name.trim()) {
      notifyApiError(
        { response: { data: { detail: "First and last name are required." } } },
        "Validation error",
        "First and last name are required."
      );
      return;
    }

    setSavingProfile(true);
    try {
      const payload: MeProfileUpdatePayload = {
        email: profile.email.trim(),
        first_name: profile.first_name.trim(),
        middle_name: profile.middle_name.trim(),
        last_name: profile.last_name.trim(),
      };
      const updated = await updateMe(payload);
      setUser(updated);
      setProfile(profileFromUser(updated));
      window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
      notifySuccess(
        "Profile updated",
        "Your account details have been saved."
      );
    } catch (err) {
      notifyApiError(err, "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    const { current_password, new_password, confirm_password } = password;

    if (!current_password || !new_password || !confirm_password) {
      notifyApiError(
        { response: { data: { detail: "Fill in all password fields." } } },
        "Validation error",
        "Fill in all password fields."
      );
      return;
    }
    if (new_password.length < 8) {
      notifyApiError(
        {
          response: {
            data: { new_password: ["Password must be at least 8 characters."] },
          },
        },
        "Validation error",
        "Password must be at least 8 characters."
      );
      return;
    }
    if (new_password !== confirm_password) {
      notifyApiError(
        { response: { data: { detail: "New passwords do not match." } } },
        "Validation error",
        "New passwords do not match."
      );
      return;
    }

    setSavingPassword(true);
    try {
      await updateMe({ current_password, new_password });
      setPassword(emptyPassword);
      notifySuccess(
        "Password updated",
        "Your password has been changed successfully."
      );
    } catch (err) {
      notifyApiError(err, "Could not update password");
    } finally {
      setSavingPassword(false);
    }
  };

  return {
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
  };
}

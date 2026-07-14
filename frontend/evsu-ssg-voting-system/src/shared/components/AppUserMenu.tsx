import { Menu, UnstyledButton } from "@mantine/core";
import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { FaChevronDown } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import {
  getMe,
  PROFILE_UPDATED_EVENT,
  type AuthUserResponse,
} from "../../features/auth/api/authApi";
import { clearAuthSession } from "../utils/authSession";
import styles from "./AppUserMenu.module.css";

interface AppUserMenuProps {
  settingsPath: string;
}

function displayName(user: AuthUserResponse | null): string {
  if (!user) return "Account";
  const first = (user.first_name ?? "").trim();
  const last = (user.last_name ?? "").trim();
  const full = [first, last].filter(Boolean).join(" ");
  return full || user.username;
}

export default function AppUserMenu({ settingsPath }: AppUserMenuProps) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = () => {
      setLoading(true);
      getMe()
        .then((profile) => {
          if (!cancelled) setUser(profile);
        })
        .catch(() => {
          if (!cancelled) setUser(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    fetchProfile();

    const onProfileUpdated = () => fetchProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, onProfileUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener(PROFILE_UPDATED_EVENT, onProfileUpdated);
    };
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    navigate("/", { replace: true });
  };

  const handleSettings = () => {
    navigate(settingsPath);
  };

  return (
    <Menu position="bottom-end" shadow="md" width={200} withArrow>
      <Menu.Target>
        <UnstyledButton className={styles.trigger} type="button">
          <span className={styles.iconWrap} aria-hidden>
            <FaUserCircle />
          </span>
          <span className={styles.name}>
            {loading ? "Loading…" : displayName(user)}
          </span>
          <FaChevronDown className={styles.chevron} aria-hidden />
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Item onClick={handleSettings}>Other settings</Menu.Item>
        <Menu.Divider />
        <Menu.Item color="red" onClick={handleLogout}>
          Logout
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

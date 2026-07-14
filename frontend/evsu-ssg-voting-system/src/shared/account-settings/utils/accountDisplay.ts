import type { AuthUserResponse } from "../../../features/auth/api/authApi";

export function formatAccountName(user: AuthUserResponse): string {
  const parts = [
    user.first_name,
    user.middle_name,
    user.last_name,
  ]
    .map((p) => (p ?? "").trim())
    .filter(Boolean);
  return parts.join(" ") || user.username;
}

export function accountInitials(user: AuthUserResponse): string {
  const first = (user.first_name ?? "").trim().charAt(0);
  const last = (user.last_name ?? "").trim().charAt(0);
  const initials = `${first}${last}`.toUpperCase();
  return initials || user.username.slice(0, 2).toUpperCase();
}

export function formatRoleLabel(role: string): string {
  if (role === "superadmin") return "Super Admin";
  if (role === "admin") return "Admin";
  if (role === "voter") return "Voter";
  return role;
}

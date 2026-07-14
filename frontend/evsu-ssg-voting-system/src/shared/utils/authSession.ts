import { clearFaceScanLocal, setProgramConfirmed } from "../../features/voter/constants";

export function clearAuthSession(): void {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("role");
  setProgramConfirmed(false);
  clearFaceScanLocal();
}

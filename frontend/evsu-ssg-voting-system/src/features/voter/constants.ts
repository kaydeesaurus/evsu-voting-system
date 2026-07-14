/** EVSU SSG voter UI accent — buttons, checkboxes */
export const VOTER_MAROON = "#800000";

export const PROGRAM_CONFIRMED_KEY = "program_confirmed";

export function setProgramConfirmed(value: boolean) {
  if (value) {
    localStorage.setItem(PROGRAM_CONFIRMED_KEY, "true");
  } else {
    localStorage.removeItem(PROGRAM_CONFIRMED_KEY);
  }
}

export function isProgramConfirmed(): boolean {
  return localStorage.getItem(PROGRAM_CONFIRMED_KEY) === "true";
}

export const FACE_SCAN_DISABLED_KEY = "face_scan_disabled";
export const FACE_ENROLLED_KEY = "face_enrolled";
export const FACE_VERIFIED_KEY = "face_verified";

export function setFaceScanDisabled(disabled: boolean) {
  if (disabled) {
    localStorage.setItem(FACE_SCAN_DISABLED_KEY, "true");
    localStorage.setItem(FACE_ENROLLED_KEY, "true");
    localStorage.setItem(FACE_VERIFIED_KEY, "true");
  } else {
    localStorage.removeItem(FACE_SCAN_DISABLED_KEY);
  }
}

export function isFaceScanDisabled(): boolean {
  return localStorage.getItem(FACE_SCAN_DISABLED_KEY) === "true";
}

export function setFaceEnrolled(value: boolean) {
  if (value) {
    localStorage.setItem(FACE_ENROLLED_KEY, "true");
  } else {
    localStorage.removeItem(FACE_ENROLLED_KEY);
  }
}

export function isFaceEnrolled(): boolean {
  return isFaceScanDisabled() || localStorage.getItem(FACE_ENROLLED_KEY) === "true";
}

export function setFaceVerified(value: boolean) {
  if (value) {
    localStorage.setItem(FACE_VERIFIED_KEY, "true");
  } else {
    localStorage.removeItem(FACE_VERIFIED_KEY);
  }
}

export function isFaceVerified(): boolean {
  return isFaceScanDisabled() || localStorage.getItem(FACE_VERIFIED_KEY) === "true";
}

export function clearFaceScanLocal() {
  localStorage.removeItem(FACE_SCAN_DISABLED_KEY);
  localStorage.removeItem(FACE_ENROLLED_KEY);
  localStorage.removeItem(FACE_VERIFIED_KEY);
}

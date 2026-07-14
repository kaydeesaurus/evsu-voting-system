import type { Voter } from "../api/voters_mgmtApi";

export function formatVoterName(voter: Voter): string {
  const last = (voter.last_name ?? "").trim();
  const first = (voter.first_name ?? "").trim();
  const middle = (voter.middle_name ?? "").trim();
  const given = [first, middle].filter(Boolean).join(" ");
  if (last && given) return `${last}, ${given}`;
  return last || given || voter.username;
}

export function voterInitials(voter: Voter): string {
  const first = (voter.first_name ?? "").trim().charAt(0);
  const last = (voter.last_name ?? "").trim().charAt(0);
  const letters = `${first}${last}`.toUpperCase();
  return letters || voter.username.slice(0, 2).toUpperCase();
}

export function isProgramConfirmed(voter: Voter): boolean {
  return Boolean(voter.program?.trim());
}

export function voterAutocompleteLabel(voter: Voter): string {
  return `${formatVoterName(voter)} (${voter.username})`;
}

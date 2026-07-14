/**
 * EVSU-style ballot label: "de la Cruz, John Mark (Party Name)"
 */
export function formatCandidateName(
  lastName: string,
  firstName: string,
  middleName?: string | null,
  partyName?: string | null
): string {
  const last = lastName.trim();
  const given = [firstName.trim(), (middleName ?? "").trim()]
    .filter(Boolean)
    .join(" ");

  const base =
    last && given ? `${last}, ${given}` : last || given || "Unknown";

  const party = (partyName ?? "").trim() || "Independent";
  return `${base} (${party})`;
}

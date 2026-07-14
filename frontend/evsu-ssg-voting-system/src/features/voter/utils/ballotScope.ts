import type { Position } from "../../admin/candidates/api/positionApi";

export interface VoterScope {
  programId: number | null;
  collegeId: number | null;
}

function positionProgramId(p: Position): number | null {
  const raw = p.program ?? (p as { program_id?: number }).program_id;
  return raw != null ? Number(raw) : null;
}

function positionCollegeId(p: Position): number | null {
  const raw = p.college ?? (p as { college_id?: number }).college_id;
  return raw != null ? Number(raw) : null;
}

export function positionAppliesToVoter(
  position: Pick<Position, "scope"> & {
    program?: number | null;
    college?: number | null;
    program_id?: number | null;
    college_id?: number | null;
  },
  voter: VoterScope
): boolean {
  if (position.scope === "general") return true;
  if (!voter.programId) return false;

  if (position.scope === "program") {
    return positionProgramId(position as Position) === voter.programId;
  }

  if (position.scope === "college") {
    return (
      positionCollegeId(position as Position) === voter.collegeId &&
      voter.collegeId != null
    );
  }

  return false;
}

export function scopeSectionLabel(
  position: Pick<Position, "scope" | "name">,
  voter?: { college_name?: string | null; program_name?: string | null }
): string {
  if (position.scope === "general") return "Campus-wide";
  if (position.scope === "college") {
    return voter?.college_name
      ? `College — ${voter.college_name}`
      : "College level";
  }
  if (position.scope === "program") {
    return voter?.program_name
      ? `Program — ${voter.program_name}`
      : "Program level";
  }
  return position.name;
}

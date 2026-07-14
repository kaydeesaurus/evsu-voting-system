import { useCallback, useEffect, useMemo, useState } from "react";
import { programsApi } from "../../admin/candidates/api/programsApi";
import { voterProfileApi, type VoterProfile } from "../api/voterProfileApi";

export function useVoterProgramConfirm() {
  const [profile, setProfile] = useState<VoterProfile | null>(null);
  const [programs, setPrograms] = useState<
    { id: number; name: string; college: number; college_name?: string }[]
  >([]);
  const [programId, setProgramId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [me, programList] = await Promise.all([
        voterProfileApi.getMe(),
        programsApi.getAll(),
      ]);
      setProfile(me);
      setPrograms(programList);

      if (me.program_id) {
        setProgramId(String(me.program_id));
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const programOptions = useMemo(() => {
    return programs.map((p) => ({
      value: String(p.id),
      label: p.college_name
        ? `${p.name} — ${p.college_name}`
        : p.name,
    }));
  }, [programs]);

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim()
    : "";

  return {
    profile,
    displayName,
    programOptions,
    programId,
    setProgramId,
    loading,
    submitting,
    setSubmitting,
    error,
    setError,
    reload: load,
  };
}

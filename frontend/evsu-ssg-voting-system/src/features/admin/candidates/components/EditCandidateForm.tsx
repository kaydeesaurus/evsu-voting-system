import { useEffect, useState, useMemo } from "react";
import type { Candidate } from "./CandidateList";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import PrimaryButton from "../../../../shared/components/PrimaryButton";

import { usePositions } from "../hooks/usePosition";
import { useParties } from "../hooks/useParty";

interface EditCandidateFormProps {
  candidate: Candidate;
  onClose: () => void;
  onSave: (
    id: number,
    data: {
      position_id?: number;
      party_id?: number;
    }
  ) => Promise<unknown>;
}

export default function EditCandidateForm({
  candidate,
  onClose,
  onSave,
}: EditCandidateFormProps) {
  const { positions, loading: positionsLoading } = usePositions();
  const { parties, loading: partiesLoading } = useParties();

  const candidateId = Number(candidate.id);

  const [positionId, setPositionId] = useState<string | null>(null);
  const [partyId, setPartyId] = useState<string | null>(null);

  useEffect(() => {
    const pos = positions.find((p) => p.name === candidate.position);
    if (pos) setPositionId(String(pos.id));
    const par = parties.find((p) => p.name === candidate.party);
    if (par) setPartyId(String(par.id));
  }, [positions, parties, candidate.position, candidate.party]);

  const positionOptions = useMemo(
    () =>
      positions.map((p) => ({
        value: String(p.id),
        label: p.name,
      })),
    [positions]
  );

  const partyOptions = useMemo(
    () =>
      parties.map((p) => ({
        value: String(p.id),
        label: p.name,
      })),
    [parties]
  );

  const handleSubmit = async () => {
    await onSave(candidateId, {
      position_id: positionId ? Number(positionId) : undefined,
      party_id: partyId ? Number(partyId) : undefined,
    });

    onClose();
  };

  return (
    <div>
      {/* Position */}
      <CustomDropdown
        label="Position Running For"
        value={positionId}
        onChange={setPositionId}
        data={positionOptions}
        placeholder="Select position"
        searchable
        clearable
        disabled={positionsLoading}
      />

      <CustomDropdown
        label="Party"
        value={partyId}
        onChange={setPartyId}
        data={partyOptions}
        placeholder="Select party"
        searchable
        clearable
        disabled={partiesLoading}
      />

      <PrimaryButton
        onClick={handleSubmit}
        text="Save"
        color="maroon"
      />
    </div>
  );
}
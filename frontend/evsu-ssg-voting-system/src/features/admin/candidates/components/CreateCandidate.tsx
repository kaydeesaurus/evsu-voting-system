import { useMemo, useRef, useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomAutocomplete from "../../../../shared/components/CustomAutocomplete";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import { formatCandidateName } from "../../../../shared/utils/formatCandidateName";
import styles from "./CreateForm.module.css";
import { usePositions } from "../hooks/usePosition";
import { useParties } from "../hooks/useParty";
import { useVoterSearch } from "../../voters_mgmt/hooks/useVoterSearch";
import { candidatesApi } from "../api/candidatesApi";
import type { Voter } from "../../voters_mgmt/api/voters_mgmtApi";

import {
  required,
  minLength,
  maxLength,
} from "../../../../shared/utils/validators";

interface Option {
  value: string;
  label: string;
}

function voterOptionLabel(v: Voter, includeUsername = false): string {
  const base = formatCandidateName(
    v.last_name ?? "",
    v.first_name ?? "",
    v.middle_name,
    null
  ).replace(/\s*\([^)]*\)$/, "");
  return includeUsername ? `${base} (${v.username})` : base;
}

/** Use only the name portion for API search (strip trailing username). */
function searchQueryFromInput(input: string): string {
  const withoutUser = input.replace(/\s*\([^)]*\)\s*$/, "").trim();
  if (withoutUser.includes(",")) {
    return withoutUser.split(",")[0].trim();
  }
  return withoutUser;
}

interface CreateCandidateFormProps {
  onSuccess?: () => void;
}

export default function CreateCandidateForm({
  onSuccess,
}: CreateCandidateFormProps) {
  const [name, setName] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [position, setPosition] = useState<string | null>(null);
  const [party, setParty] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const skipClearOnChange = useRef(false);

  const { positions } = usePositions();
  const { parties } = useParties();

  const { results, loading, error: searchError, search } = useVoterSearch();

  const voterOptions: Option[] = useMemo(
    () =>
      results.map((v) => ({
        value: String(v.id),
        label: voterOptionLabel(v, true),
      })),
    [results]
  );

  const positionOptions: Option[] = useMemo(() => {
    return positions.map((p) => ({
      value: String(p.id),
      label: p.name,
    }));
  }, [positions]);

  const partyOptions: Option[] = useMemo(() => {
    return parties.map((p) => ({
      value: String(p.id),
      label: p.name,
    }));
  }, [parties]);

  const handleVoterChange = (val: string) => {
    setName(val);

    if (skipClearOnChange.current) {
      skipClearOnChange.current = false;
      return;
    }

    const matched = results.find((r) => voterOptionLabel(r, true) === val);
    if (matched) {
      setUserId(matched.id);
      return;
    }

    setUserId(null);
    const q = searchQueryFromInput(val);
    if (q.length >= 2) {
      setHasSearched(true);
      search(q);
    } else {
      setHasSearched(false);
    }
  };

  const handleVoterSelect = (optionValue: string) => {
    const selected =
      results.find((r) => r.id.toString() === optionValue) ??
      results.find((r) => voterOptionLabel(r, true) === optionValue);
    if (!selected) return;

    skipClearOnChange.current = true;
    setUserId(selected.id);
    setName(voterOptionLabel(selected, true));
    setHasSearched(true);
  };

  const handleSubmit = async () => {
    if (!userId) {
      setErrorMessage("Select a voter from the search results.");
      return;
    }

    if (!position) {
      setErrorMessage("Position is required");
      return;
    }

    if (!party) {
      setErrorMessage("Party is required");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      await candidatesApi.create({
        user_id: userId,
        position_id: Number(position),
        party_id: Number(party),
      });

      setName("");
      setUserId(null);
      setPosition(null);
      setParty(null);
      setHasSearched(false);
      onSuccess?.();
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setErrorMessage(
        typeof detail === "string"
          ? detail
          : err instanceof Error
            ? err.message
            : "Failed to create candidate"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.formContainer}>
      <CustomAutocomplete
        placeholder="Search voter (last name, first name…)"
        value={name}
        onChange={handleVoterChange}
        onSelect={handleVoterSelect}
        clearable
        loading={loading}
        data={voterOptions}
      />

      {userId && (
        <p className={styles.hint} style={{ color: "#166534" }}>
          Voter selected. You can change position and party below.
        </p>
      )}

      {searchError && (
        <p className={styles.hint} style={{ color: "#b42318" }}>
          {searchError}
        </p>
      )}

      {!loading &&
        !userId &&
        hasSearched &&
        searchQueryFromInput(name).length >= 2 &&
        voterOptions.length === 0 && (
          <p className={styles.hint}>No voters found. Try another name.</p>
        )}

      <CustomDropdown
        label="Position"
        placeholder="Select position"
        data={positionOptions}
        value={position}
        onChange={setPosition}
        searchable
        clearable
      />

      <CustomDropdown
        label="Party"
        placeholder="Select party"
        data={partyOptions}
        value={party}
        onChange={setParty}
        searchable
        clearable
      />

      <div className={styles.buttonRow}>
        {errorMessage && (
          <span className={styles.errorText}>{errorMessage}</span>
        )}
        <PrimaryButton
          text={submitting ? "Creating…" : "Confirm Creation"}
          color="maroon"
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
}

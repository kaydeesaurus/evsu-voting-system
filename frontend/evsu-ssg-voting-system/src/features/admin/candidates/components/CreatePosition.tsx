import { useMemo, useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import styles from "./CreateForm.module.css";
import { useColleges } from "../hooks/useColleges";
import { usePrograms } from "../hooks/useProgram";
import { useNavigate } from "react-router-dom";

import {
  required,
  minLength,
  maxLength,
} from "../../../../shared/utils/validators";

import { usePositions } from "../hooks/usePosition";

export default function CreatePositionForm() {
  const [name, setName] = useState("");
  const [scope, setScope] = useState<"program" | "college" | "general">("general");
  const [program, setProgram] = useState<string | null>(null);
  const [college, setCollege] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const navigate = useNavigate();

  const { createPosition } = usePositions();
  const { colleges } = useColleges();
  const { programs } = usePrograms();

  const scopeOptions = [
    { value: "program", label: "Program Level" },
    { value: "college", label: "College Level" },
    { value: "general", label: "General" },
  ];

  const programOptions = useMemo(() => {
    return programs.map((p) => ({
      value: String(p.id),
      label: p.name,
    }));
  }, [programs]);

  const collegeOptions = useMemo(() => {
    return colleges.map((c) => ({
      value: String(c.id),
      label: c.name,
    }));
  }, [colleges]);

  const handleSubmit = async () => {
    const nameError =
      required(name) || minLength(name, 3) || maxLength(name, 50);

    if (!scope) {
      setErrorMessage("Scope is required");
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    if (nameError) {
      setErrorMessage(nameError);
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    if (scope === "program" && !program) {
      setErrorMessage("Program is required for Program Level");
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    if (scope === "college" && !college) {
      setErrorMessage("College is required for College Level");
      setTimeout(() => setErrorMessage(""), 4000);
      return;
    }

    try {
      await createPosition({
        name,
        scope,
        program: program ? String(program) : null,
        college: college ? String(college) : null,
      });

      navigate("/admin/candidates");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to create position"
      );
    }
  };

  return (
    <div className={styles.formContainer}>
      <p className={styles.hint}>
        Adds a reusable position to the catalog. Use &quot;Add to ballot&quot;
        below to attach it to this election and set max votes.
      </p>

      {/* Position Name */}
      <CustomTextInput
        label="Position Name"
        placeholder="Enter position name"
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        required
      />

      {/* Scope */}
      <CustomDropdown
        label="Scope"
        placeholder="Select scope"
        data={scopeOptions}
        value={scope}
        onChange={(val) => {
          setScope(val); //TODO: fix shit
        }}
        clearable
      />

      {/* Program */}
      {scope === "program" && (
        <CustomDropdown
          label="Program"
          placeholder="Select program"
          data={programOptions}
          value={String(program)}
          onChange={setProgram}
          searchable
          clearable
        />
      )}

      {/* College */}
      {scope === "college" && (
        <CustomDropdown
          label="College"
          placeholder="Select college"
          data={collegeOptions}
          value={String(college)}
          onChange={setCollege}
          searchable
          clearable
        />
      )}

      {/* Button + Error */}
      <div className={styles.buttonRow}>
        {errorMessage && (
          <span className={styles.errorText}>{errorMessage}</span>
        )}
        <PrimaryButton
          text="Confirm Creation"
          color="maroon"
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
}
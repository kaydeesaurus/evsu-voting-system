import { Stack } from "@mantine/core";
import AdminSectionHeader from "../../shared/AdminSectionHeader";
import CustomAutocomplete from "../../../../shared/components/CustomAutocomplete";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import VoterDetailPanel from "../components/VoterDetailPanel";
import VotersTable from "../components/VotersTable";
import { useVotersList } from "../hooks/useVotersList";
import { voterAutocompleteLabel } from "../utils/voterDisplay";
import styles from "./VotersPage.module.css";

const PROGRAM_FILTER_OPTIONS = [
  { value: "", label: "All voters" },
  { value: "true", label: "Program confirmed" },
  { value: "false", label: "Program not confirmed" },
];

export default function VotersPage() {
  const {
    voters,
    loading,
    error,
    searchInput,
    setSearchInput,
    programFilter,
    setProgramFilter,
    selected,
    selectedId,
    selectById,
    clearSelection,
  } = useVotersList();

  const autocompleteOptions = voters.map((voter) => ({
    value: voter.id.toString(),
    label: voterAutocompleteLabel(voter),
  }));

  const handleAutocompleteSelect = (id: string) => {
    const voterId = Number(id);
    if (!Number.isNaN(voterId)) {
      selectById(voterId);
    }
  };

  return (
    <Stack className={styles.container}>
      <AdminSectionHeader
        title="Voters"
        subtitle="Within this page, you may search and view registered voter details"
      />

      <div className={styles.filtersRow}>
        <div className={styles.searchField}>
          <CustomAutocomplete
            placeholder="Search by name, student ID, or email"
            value={searchInput}
            onChange={(val) => {
              setSearchInput(val);
              if (!val) clearSelection();
            }}
            onSelect={handleAutocompleteSelect}
            data={autocompleteOptions}
            loading={loading}
            clearable
          />
        </div>
        <CustomDropdown
          placeholder="Program status"
          data={PROGRAM_FILTER_OPTIONS}
          value={programFilter}
          onChange={(value) =>
            setProgramFilter((value as "" | "true" | "false") ?? "")
          }
          searchable={false}
          clearable={false}
        />
      </div>

      <VotersTable
        voters={voters}
        loading={loading}
        error={error}
        selectedId={selectedId}
        onSelect={selectById}
      />

      <VoterDetailPanel voter={selected} />
    </Stack>
  );
}

import { BackgroundElectionProvider } from "../../../../shared/contexts/BackgroundElectionContext";

import CandidateList, { type Candidate } from "../components/CandidateList";
import EditCandidateForm from "../components/EditCandidateForm";

import Header from "../components/Header";
import OnBackgroundElectionBox from "../components/OnBackgroundElectionBox";
import ElectionBallotPanel from "../components/ElectionBallotPanel";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import CustomPagination from "../../../../shared/components/CustomPagination";
import CustomModal from "../../../../shared/components/CustomModal";

import styles from "./CandidatePage.module.css";

import { Stack } from "@mantine/core";
import { useCandidates } from "../hooks/useCandidates";
import { usePositions } from "../hooks/usePosition";
import { useParties } from "../hooks/useParty";
import { useState } from "react";
import { useBackgroundElection } from "../../shared/hooks/useBackgroundElection";

function CandidatesContent() {
  const { election_id } = useBackgroundElection();

  const {
    candidates,
    page,
    totalPages,
    filters,
    fetchCandidates,
    updateFilters,
    deleteCandidate,
    updateCandidate,
  } = useCandidates(10, election_id);

  const { positions } = usePositions();
  const { parties } = useParties();

  const [open, setOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] =
    useState<Candidate | null>(null);

  const positionOptions = [
    { value: "", label: "All" },
    ...positions.map((p) => ({
      value: p.id.toString(),
      label: p.name,
    })),
  ];

  const partyOptions = [
    { value: "", label: "All" },
    ...parties.map((p) => ({
      value: p.id.toString(),
      label: p.name,
    })),
  ];

  const mappedCandidates: Candidate[] = candidates.map((c) => ({
    id: c.id.toString(),
    name: c.full_name,
    position: c.position_name,
    party: c.party_name || "Independent",
  }));

  return (
    <Stack className={styles.container}>
      <Header
        onCandidateCreated={() => fetchCandidates(page, filters)}
      />
      <OnBackgroundElectionBox />
      <ElectionBallotPanel />

      {/* Filters */}
      <div className={styles.filtersRow}>
        <CustomDropdown
          placeholder="Select position"
          data={positionOptions}
          value={filters.position ?? null}
          onChange={(value) =>
            updateFilters({ position: value || null })
          }
          searchable
          clearable
        />

        <CustomDropdown
          placeholder="Select party"
          data={partyOptions}
          value={filters.party ?? null}
          onChange={(value) =>
            updateFilters({ party: value || null })
          }
          searchable
          clearable
        />
      </div>

      {/* Table */}
      <CandidateList
        candidates={mappedCandidates}
        onDelete={(c) => deleteCandidate(Number(c.id))}
        onEdit={(c) => {
          setSelectedCandidate(c);
          setOpen(true);
        }}
        onSave={(id, data) =>
          updateCandidate(id, {
            position_id: data.position_id,
            party_id: data.party_id,
          })
        }
      />

      {/* Pagination */}
      <div className={styles.pagination}>
        <CustomPagination
          value={page}
          total={totalPages}
          onChange={(p) => fetchCandidates(p)}
        />
      </div>

      {/* Modal */}
      <CustomModal
        opened={open}
        onClose={() => setOpen(false)}
        title="Edit Candidate"
      >
        {selectedCandidate && (
          <EditCandidateForm
            candidate={selectedCandidate}
            onClose={() => setOpen(false)}
            onSave={updateCandidate}
          />
        )}
      </CustomModal>
    </Stack>
  );
}

export default function CandidatesPage() {
  return (
    <BackgroundElectionProvider>
      <CandidatesContent />
    </BackgroundElectionProvider>
  );
}
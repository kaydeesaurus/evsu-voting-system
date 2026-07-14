import { Stack } from "@mantine/core";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import Header from "../components/Header";
import VoteLogsList from "../components/VoteLogsList";
import { useVoteLogs } from "../hooks/useVoteLogs";
import styles from "./BlockchainLogsPage.module.css";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "confirmed", label: "Confirmed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

export default function BlockchainLogsPage() {
  const {
    rows,
    loading,
    error,
    page,
    totalPages,
    statusFilter,
    setPage,
    updateStatusFilter,
  } = useVoteLogs();

  return (
    <Stack className={styles.container}>
      <Header />

      <div className={styles.filtersRow}>
        <CustomDropdown
          placeholder="Filter by chain status"
          data={STATUS_OPTIONS}
          value={statusFilter ?? ""}
          onChange={(value) => updateStatusFilter(value || null)}
          searchable={false}
          clearable
        />
      </div>

      <VoteLogsList
        rows={rows}
        loading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </Stack>
  );
}

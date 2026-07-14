import { Stack } from "@mantine/core";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import Header from "../components/Header";
import FaceLogsList from "../components/FaceLogsList";
import { useFaceLogs } from "../hooks/useFaceLogs";
import styles from "./FaceScanLogsPage.module.css";

const RESULT_OPTIONS = [
  { value: "", label: "All results" },
  { value: "true", label: "Pass" },
  { value: "false", label: "Fail" },
];

export default function FaceScanLogsPage() {
  const { rows, loading, error, successFilter, updateSuccessFilter } =
    useFaceLogs();

  return (
    <Stack className={styles.container}>
      <Header />

      <div className={styles.filtersRow}>
        <CustomDropdown
          placeholder="Filter by result"
          data={RESULT_OPTIONS}
          value={successFilter ?? ""}
          onChange={(value) => updateSuccessFilter(value || null)}
          searchable={false}
          clearable
        />
      </div>

      <FaceLogsList rows={rows} loading={loading} error={error} />
    </Stack>
  );
}

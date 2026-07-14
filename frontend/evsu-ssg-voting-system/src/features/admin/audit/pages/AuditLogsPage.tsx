import { Stack, Tabs } from "@mantine/core";
import { useSearchParams } from "react-router-dom";
import CustomDropdown from "../../../../shared/components/CustomDropdown";
import VoteLogsList from "../../blockchain/components/VoteLogsList";
import { useVoteLogs } from "../../blockchain/hooks/useVoteLogs";
import FaceLogsList from "../../face_scan/components/FaceLogsList";
import { useFaceLogs } from "../../face_scan/hooks/useFaceLogs";
import FaceScanDisabledBanner from "../components/FaceScanDisabledBanner";
import Header from "../components/Header";
import VotingAuditList from "../components/VotingAuditList";
import { useVotingAuditLogs } from "../hooks/useVotingAuditLogs";
import styles from "./AuditLogsPage.module.css";

const VOTING_ACTION_OPTIONS = [
  { value: "", label: "All actions" },
  { value: "ballot_submit_attempt", label: "Submit attempt" },
  { value: "ballot_submit_success", label: "Submit success" },
  { value: "ballot_submit_rejected", label: "Submit rejected" },
  { value: "blockchain_recorded", label: "Blockchain recorded" },
  { value: "blockchain_failed", label: "Blockchain failed" },
];

const RESULT_OPTIONS = [
  { value: "", label: "All results" },
  { value: "true", label: "Success" },
  { value: "false", label: "Failed" },
];

const CHAIN_STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "confirmed", label: "Confirmed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

const AUDIT_TABS = ["voting", "blockchain", "face"] as const;
type AuditTab = (typeof AUDIT_TABS)[number];

function parseTab(value: string | null): AuditTab {
  if (value && AUDIT_TABS.includes(value as AuditTab)) {
    return value as AuditTab;
  }
  return "voting";
}

function VotingAuditPanel() {
  const {
    rows,
    loading,
    error,
    actionFilter,
    successFilter,
    updateActionFilter,
    updateSuccessFilter,
  } = useVotingAuditLogs();

  return (
    <>
      <div className={styles.filtersRow}>
        <CustomDropdown
          placeholder="Filter by action"
          data={VOTING_ACTION_OPTIONS}
          value={actionFilter ?? ""}
          onChange={(value) => updateActionFilter(value || null)}
          searchable={false}
          clearable
        />
        <CustomDropdown
          placeholder="Filter by result"
          data={RESULT_OPTIONS}
          value={successFilter ?? ""}
          onChange={(value) => updateSuccessFilter(value || null)}
          searchable={false}
          clearable
        />
      </div>
      <VotingAuditList rows={rows} loading={loading} error={error} />
    </>
  );
}

function BlockchainAuditPanel() {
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
    <>
      <div className={styles.filtersRow}>
        <CustomDropdown
          placeholder="Filter by chain status"
          data={CHAIN_STATUS_OPTIONS}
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
    </>
  );
}

function FaceScanAuditPanel() {
  const { rows, loading, error, successFilter, updateSuccessFilter } =
    useFaceLogs();

  return (
    <>
      <FaceScanDisabledBanner />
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
    </>
  );
}

export default function AuditLogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get("tab"));

  const handleTabChange = (value: string | null) => {
    const next = parseTab(value);
    setSearchParams(next === "voting" ? {} : { tab: next }, { replace: true });
  };

  return (
    <Stack className={styles.container}>
      <Header />

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        color="#800000"
        className={styles.tabs}
      >
        <Tabs.List className={styles.tabList}>
          <Tabs.Tab value="voting">Voting audit</Tabs.Tab>
          <Tabs.Tab value="blockchain">Blockchain</Tabs.Tab>
          <Tabs.Tab value="face">Face scan</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="voting" className={styles.tabPanel}>
          {activeTab === "voting" ? <VotingAuditPanel /> : null}
        </Tabs.Panel>
        <Tabs.Panel value="blockchain" className={styles.tabPanel}>
          {activeTab === "blockchain" ? <BlockchainAuditPanel /> : null}
        </Tabs.Panel>
        <Tabs.Panel value="face" className={styles.tabPanel}>
          {activeTab === "face" ? <FaceScanAuditPanel /> : null}
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

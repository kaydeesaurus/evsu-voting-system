import { Stack } from "@mantine/core";
import { Link } from "react-router-dom";
import { FaArrowsRotate } from "react-icons/fa6";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import VoteLogsList from "../../blockchain/components/VoteLogsList";
import FaceLogsList from "../../face_scan/components/FaceLogsList";
import VotingAuditList from "../../audit/components/VotingAuditList";
import AdminSectionHeader from "../../shared/AdminSectionHeader";
import ElectionOverviewCard from "../components/ElectionOverviewCard";
import QuickLinksGrid from "../components/QuickLinksGrid";
import RecentBallotsList from "../components/RecentBallotsList";
import ResultsPreview from "../components/ResultsPreview";
import StatCardGrid from "../components/StatCardGrid";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import styles from "./AdminDashboardPage.module.css";

const EMPTY_STATS = {
  total_voters: 0,
  voters_ready: 0,
  total_candidates: 0,
  ballots_submitted: 0,
  votes_cast: 0,
  remaining_voters: 0,
  turnout_percent: null,
  blockchain_confirmed: 0,
  blockchain_failed: 0,
  face_attempts_24h: 0,
  face_pass_rate_24h: null,
};

export default function AdminDashboardPage() {
  const { data, loading, error, refresh } = useAdminDashboard();

  return (
    <Stack className={styles.container}>
      <AdminSectionHeader
        title="Dashboard"
        subtitle="Within this page, you may view EVSU SSG voting overview, turnout, and live results for audit"
        action={
          <PrimaryButton
            icon={<FaArrowsRotate />}
            text={loading ? "Refreshing…" : "Refresh"}
            color="maroon"
            onClick={() => void refresh()}
            disabled={loading}
          />
        }
      />

      {error ? (
        <div className={styles.error} role="alert">
          {error}
          <button
            type="button"
            className={styles.retry}
            onClick={() => void refresh()}
          >
            Try again
          </button>
        </div>
      ) : null}

      <ElectionOverviewCard
        activated={data?.activated_election ?? null}
        background={data?.background_election ?? null}
        loading={loading && !data}
      />

      <StatCardGrid stats={data?.stats ?? EMPTY_STATS} loading={loading && !data} />

      <ResultsPreview
        results={data?.results ?? []}
        electionTitle={data?.activated_election?.title ?? null}
        loading={loading && !data}
      />

      <div className={styles.sectionBar}>
        <span className={styles.sectionLabel}>Voter timeline</span>
        <Link to="/admin/general-logs" className={styles.sectionLink}>
          View all logs
        </Link>
      </div>
      <RecentBallotsList
        rows={data?.voter_timeline ?? []}
        loading={loading && !data}
      />

      <div className={styles.sectionBar}>
        <span className={styles.sectionLabel}>Blockchain logs</span>
        <Link
          to="/admin/general-logs?tab=blockchain"
          className={styles.sectionLink}
        >
          View all
        </Link>
      </div>
      <VoteLogsList
        rows={data?.blockchain_logs ?? []}
        loading={loading && !data}
        error={null}
        page={1}
        totalPages={1}
        onPageChange={() => undefined}
      />

      <div className={styles.sectionBar}>
        <span className={styles.sectionLabel}>System logs</span>
        <Link to="/admin/general-logs" className={styles.sectionLink}>
          View all
        </Link>
      </div>
      <p className={styles.subsectionTitle}>Voting events</p>
      <VotingAuditList
        rows={data?.system_logs ?? []}
        loading={loading && !data}
        error={null}
      />
      <p className={styles.subsectionTitle}>Face verification</p>
      <FaceLogsList
        rows={data?.face_logs ?? []}
        loading={loading && !data}
        error={null}
      />

      <QuickLinksGrid />
    </Stack>
  );
}

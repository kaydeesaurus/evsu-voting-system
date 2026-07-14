import type { DashboardStats } from "../api/dashboardApi";
import styles from "./StatCardGrid.module.css";

interface StatCardGridProps {
  stats: DashboardStats;
  loading?: boolean;
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className={styles.card}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </div>
  );
}

export default function StatCardGrid({ stats, loading }: StatCardGridProps) {
  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={`${styles.card} ${styles.skeleton}`} />
        ))}
      </div>
    );
  }

  const turnout =
    stats.turnout_percent != null ? `${stats.turnout_percent}%` : "—";

  const faceRate =
    stats.face_pass_rate_24h != null
      ? `${stats.face_pass_rate_24h}% pass`
      : "—";

  return (
    <div className={styles.grid}>
      <StatCard label="Total voters" value={stats.total_voters} />
      <StatCard
        label="Votes cast"
        value={stats.votes_cast}
        hint="Vote lines for activated election"
      />
      <StatCard
        label="Remaining voters"
        value={stats.remaining_voters}
        hint="Program confirmed, not yet voted"
      />
      <StatCard
        label="Ballots submitted"
        value={stats.ballots_submitted}
        hint="Activated election"
      />
      <StatCard label="Turnout" value={turnout} hint="Ballots ÷ program confirmed" />
      <StatCard label="Candidates" value={stats.total_candidates} />
      <StatCard
        label="Blockchain"
        value={`${stats.blockchain_confirmed} ok`}
        hint={
          stats.blockchain_failed > 0
            ? `${stats.blockchain_failed} failed`
            : "On-chain vote records"
        }
      />
      <StatCard
        label="Face scan (24h)"
        value={stats.face_attempts_24h}
        hint={faceRate}
      />
    </div>
  );
}

import { useNavigate } from "react-router-dom";
import type { Election } from "../../admin/elections/api/electionsApi";
import PrimaryButton from "../../../shared/components/PrimaryButton";
import { formatDateRange } from "../../../shared/utils/formatDate";
import { useFaceScanVoter } from "../face_scan/FaceScanVoterProvider";
import { VOTER_MAROON } from "../constants";
import styles from "./ElectionCard.module.css";

interface ElectionCardProps {
  election: Election | null;
  loading?: boolean;
  disabled?: boolean;
  hasVoted?: boolean;
  votedAt?: string | null;
}

export default function ElectionCard({
  election,
  loading = false,
  disabled = false,
  hasVoted = false,
  votedAt = null,
}: ElectionCardProps) {
  const navigate = useNavigate();
  const { requireFaceScan } = useFaceScanVoter();

  const handleParticipate = () => {
    requireFaceScan({
      purpose: "participate",
      onAllowed: () => navigate("/voter/voting"),
    });
  };

  const isDisabled = disabled || loading || !election || hasVoted;

  const title = loading ? "Loading election…" : (election?.title ?? "SSG Election");
  const dateRange =
    loading || !election
      ? "—"
      : formatDateRange(election.startDate, election.endDate);

  return (
    <div className={styles.box}>
      <div className={styles.row}>
        <div className={styles.info}>
          <span className={styles.title}>{title}</span>
          <span className={styles.duration}>{dateRange}</span>
          {hasVoted && (
            <span className={styles.votedBadge}>
              You already voted
              {votedAt
                ? ` · ${new Date(votedAt).toLocaleString()}`
                : ""}
            </span>
          )}
        </div>
        <div className={styles.buttonWrapper}>
          <PrimaryButton
            text={hasVoted ? "Already voted" : "Participate"}
            onClick={handleParticipate}
            color={VOTER_MAROON}
            disabled={isDisabled}
          />
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { notifyWarning } from "../../../shared/components/Notifications";
import PositionsWithCandidates from "../components/PositionsWithCandidates";
import VoteReceipt from "../components/VoteReceipt";
import type { VoteReviewLine } from "../api/voting.types";
import { useActivatedElection } from "../hooks/useActivatedElection";
import { useVoteStatus } from "../hooks/useVoteStatus";
import styles from "./VoterVotingPage.module.css";

export default function VoterVotingPage() {
  const navigate = useNavigate();
  const { election } = useActivatedElection();
  const { status: voteStatus, loading: statusLoading } = useVoteStatus(
    election?.id ?? null
  );

  const [receipt, setReceipt] = useState<{
    submittedAt: string;
    votesRecorded: number;
    choicesSummary: VoteReviewLine[];
  } | null>(null);

  useEffect(() => {
    if (statusLoading || !voteStatus?.has_voted || receipt) return;
    notifyWarning(
      "Already voted",
      "You have already submitted a ballot for this election."
    );
    navigate("/voter/dashboard", { replace: true });
  }, [statusLoading, voteStatus, receipt, navigate]);

  if (receipt && election) {
    return (
      <div className={styles.container}>
        <VoteReceipt
          electionTitle={election.title}
          submittedAt={receipt.submittedAt}
          votesRecorded={receipt.votesRecorded}
          choicesSummary={receipt.choicesSummary}
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <PositionsWithCandidates onVoteSuccess={setReceipt} />
    </div>
  );
}

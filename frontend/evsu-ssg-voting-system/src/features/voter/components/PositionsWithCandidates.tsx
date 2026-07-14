import { useState } from "react";
import {
  notifyError,
  notifySuccess,
} from "../../../shared/components/Notifications";
import { useConfirm } from "../../../shared/context/ConfirmProvider";
import CustomCheckbox from "../../../shared/components/CustomCheckbox";
import OutlineButton from "../../../shared/components/OutlineButton";
import PrimaryButton from "../../../shared/components/PrimaryButton";
import { useFaceScanVoter } from "../face_scan/FaceScanVoterProvider";
import { VOTER_MAROON } from "../constants";
import type { VoteReviewLine } from "../api/voting.types";
import { useVotingBallot } from "../hooks/useVotingBallot";
import pageStyles from "../pages/VoterVotingPage.module.css";
import ReviewVotesModal from "./ReviewVotesModal";
import styles from "./PositionsWithCandidates.module.css";

interface PositionsWithCandidatesProps {
  onVoteSuccess?: (receipt: {
    submittedAt: string;
    votesRecorded: number;
    choicesSummary: VoteReviewLine[];
  }) => void;
}

export default function PositionsWithCandidates({
  onVoteSuccess,
}: PositionsWithCandidatesProps) {
  const {
    election,
    positions,
    loading,
    error,
    hasSelections,
    getReviewSummary,
    toggleCandidate,
    isSelected,
    submitting,
    submitBallot,
    reload,
  } = useVotingBallot();

  const [reviewOpen, setReviewOpen] = useState(false);
  const { requireFaceScan } = useFaceScanVoter();
  const confirm = useConfirm();

  const handleReview = () => {
    setReviewOpen(true);
  };

  const submitAfterConfirm = async () => {
    const result = await submitBallot();
    if (result.ok) {
      if (onVoteSuccess && result.submittedAt) {
        onVoteSuccess({
          submittedAt: result.submittedAt,
          votesRecorded: result.votesRecorded,
          choicesSummary: result.choicesSummary,
        });
        return;
      }
      notifySuccess(
        "Vote submitted",
        "Your ballot was saved and recorded on the blockchain (Ganache)."
      );
    } else {
      notifyError("Submission failed", result.message, 8000);
    }
  };

  const handleFinalize = async () => {
    if (!hasSelections) {
      notifyError(
        "No selections",
        "Please select at least one candidate before finalizing."
      );
      return;
    }

    const confirmed = await confirm({
      title: "Finalize vote",
      message:
        "Finalize your vote? You cannot change selections after submitting.",
      confirmLabel: "Finalize vote",
    });

    if (!confirmed) return;

    requireFaceScan({
      purpose: "finalize",
      onAllowed: () => void submitAfterConfirm(),
    });
  };

  if (loading) {
    return (
      <div className={pageStyles.container}>
        <div className={`${styles.stateBox} ${styles.wrapper}`}>
          Loading ballot…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={pageStyles.container}>
        <div
          className={`${styles.stateBox} ${styles.stateBoxError} ${styles.wrapper}`}
        >
          <p>{error}</p>
          <button type="button" onClick={reload}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={pageStyles.container}>
      <header className={pageStyles.header}>
        <span className={pageStyles.sectionLabel}>Cast your vote</span>
        <h1 className={pageStyles.electionTitle}>
          {election?.title ?? "SSG Election"}
        </h1>
        <p className={pageStyles.subtitle}>
          Choose candidates per position below (background election ballot).
        </p>
      </header>

      {positions.length === 0 ? (
        <div className={`${styles.stateBox} ${styles.wrapper}`}>
          No positions or candidates found for the background election yet.
        </div>
      ) : (
        <div className={styles.wrapper}>
          {positions.map((position) => (
            <section key={position.positionKey} className={styles.positionTile}>
              {position.scopeLabel && (
                <span className={styles.scopeLabel}>{position.scopeLabel}</span>
              )}
              <h2 className={styles.positionTitle}>{position.positionName}</h2>

              {position.maxVotes > 1 && (
                <p className={styles.maxVotesHint}>
                  Select up to {position.maxVotes} candidates.
                </p>
              )}

              <div className={styles.candidateList}>
                {position.candidates.length === 0 ? (
                  <p className={styles.emptyPosition}>
                    No candidates for this position.
                  </p>
                ) : (
                  position.candidates.map((candidate) => (
                    <CustomCheckbox
                      key={candidate.id}
                      accentColor={VOTER_MAROON}
                      label={candidate.displayLabel}
                      checked={isSelected(position.positionKey, candidate.id)}
                      onChange={() =>
                        toggleCandidate(
                          position.positionKey,
                          candidate.id,
                          position.maxVotes
                        )
                      }
                    />
                  ))
                )}
              </div>
            </section>
          ))}

          <div className={styles.actionRow}>
            <div className={styles.actionPrimary}>
              <PrimaryButton
                text="Finalize Vote"
                onClick={handleFinalize}
                color={VOTER_MAROON}
                disabled={!hasSelections || submitting}
              />
            </div>
            <div className={styles.actionSecondary}>
              <OutlineButton
                text="Review Votes"
                onClick={handleReview}
                color={VOTER_MAROON}
              />
            </div>
          </div>
        </div>
      )}

      <ReviewVotesModal
        opened={reviewOpen}
        onClose={() => setReviewOpen(false)}
        reviewLines={getReviewSummary()}
      />
    </div>
  );
}

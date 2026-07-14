import CustomModal from "../../../shared/components/CustomModal";
import type { VoteReviewLine } from "../api/voting.types";
import styles from "./ReviewVotesModal.module.css";

interface ReviewVotesModalProps {
  opened: boolean;
  onClose: () => void;
  reviewLines: VoteReviewLine[];
}

export default function ReviewVotesModal({
  opened,
  onClose,
  reviewLines,
}: ReviewVotesModalProps) {
  return (
    <CustomModal opened={opened} onClose={onClose} title="Review your votes" size="lg">
      <div className={styles.content}>
        {reviewLines.map((line) => (
          <div key={line.positionName} className={styles.row}>
            <h3 className={styles.positionName}>{line.positionName}</h3>
            {line.choices.length === 0 ? (
              <p className={styles.noVote}>No selection</p>
            ) : (
              <ul className={styles.choiceList}>
                {line.choices.map((choice) => (
                  <li key={`${line.positionName}-${choice.fullName}`}>
                    {choice.fullName}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </CustomModal>
  );
}

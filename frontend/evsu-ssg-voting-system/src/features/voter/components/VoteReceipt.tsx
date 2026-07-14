import { Link } from "react-router-dom";
import type { VoteReviewLine } from "../api/voting.types";
import styles from "./VoteReceipt.module.css";

interface VoteReceiptProps {
  electionTitle: string;
  submittedAt: string;
  votesRecorded: number;
  choicesSummary: VoteReviewLine[];
}

export default function VoteReceipt({
  electionTitle,
  submittedAt,
  votesRecorded,
  choicesSummary,
}: VoteReceiptProps) {
  return (
    <div className={styles.wrap}>
      <h2 className={styles.title}>Vote recorded</h2>
      <p className={styles.subtitle}>
        Your ballot was saved to the database and recorded on the blockchain.
      </p>
      <dl className={styles.details}>
        <div>
          <dt>Election</dt>
          <dd>{electionTitle}</dd>
        </div>
        <div>
          <dt>Submitted</dt>
          <dd>{new Date(submittedAt).toLocaleString()}</dd>
        </div>
        <div>
          <dt>Positions voted</dt>
          <dd>{votesRecorded}</dd>
        </div>
      </dl>

      {choicesSummary.length > 0 ? (
        <section className={styles.choicesSection}>
          <h3 className={styles.choicesHeading}>Your selections</h3>
          <div className={styles.choicesList}>
            {choicesSummary.map((line) => (
              <div key={line.positionName} className={styles.choiceRow}>
                <h4 className={styles.positionName}>{line.positionName}</h4>
                <ul className={styles.candidateList}>
                  {line.choices.map((choice) => (
                    <li key={`${line.positionName}-${choice.fullName}`}>
                      {choice.fullName}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <Link to="/voter/dashboard" className={styles.link}>
        Back to dashboard →
      </Link>
    </div>
  );
}

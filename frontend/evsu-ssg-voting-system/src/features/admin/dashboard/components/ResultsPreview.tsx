import type { ResultPositionRow } from "../api/dashboardApi";
import styles from "./ResultsPreview.module.css";

interface ResultsPreviewProps {
  results: ResultPositionRow[];
  electionTitle: string | null;
  loading?: boolean;
}

export default function ResultsPreview({
  results,
  electionTitle,
  loading,
}: ResultsPreviewProps) {
  if (loading) {
    return (
      <section className={styles.section}>
        <h2 className={styles.heading}>Votes per candidate</h2>
        <p className={styles.empty}>Loading tallies…</p>
      </section>
    );
  }

  if (!electionTitle) {
    return (
      <section className={styles.section}>
        <h2 className={styles.heading}>Votes per candidate</h2>
        <p className={styles.empty}>
          Activate an election and collect ballots to see live tallies.
        </p>
      </section>
    );
  }

  if (results.length === 0) {
    return (
      <section className={styles.section}>
        <h2 className={styles.heading}>Votes per candidate</h2>
        <p className={styles.subheading}>{electionTitle}</p>
        <p className={styles.empty}>No positions or votes yet for this election.</p>
      </section>
    );
  }

  const maxVotes = Math.max(
    1,
    ...results.flatMap((row) => row.candidates.map((c) => c.votes))
  );

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Votes per candidate</h2>
      <p className={styles.subheading}>
        {electionTitle} — vote counts from submitted ballots
      </p>

      <div className={styles.positions}>
        {results.map((position) => (
          <div key={position.position_id} className={styles.positionCard}>
            <h3 className={styles.positionName}>{position.position_name}</h3>
            <ul className={styles.candidateList}>
              {position.candidates.map((candidate, index) => (
                <li key={candidate.candidate_id} className={styles.candidateRow}>
                  <span className={styles.rank}>{index + 1}</span>
                  <div className={styles.candidateInfo}>
                    <span className={styles.candidateName}>{candidate.name}</span>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${(candidate.votes / maxVotes) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className={styles.voteCount}>{candidate.votes}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

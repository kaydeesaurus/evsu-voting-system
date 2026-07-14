import PublicAuthHeader from "../../../shared/components/PublicAuthHeader";
import LoginForm from "../components/LoginForm";
import styles from "./LoginPage.module.css";

const FEATURE_HIGHLIGHTS = [
  {
    id: "face-scan",
    label: "Face Scan",
    description: "Identity verified before every ballot",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    id: "blockchain",
    label: "Blockchain",
    description: "Tamper-proof vote records on chain",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <rect x="2" y="7" width="6" height="6" rx="1" />
        <rect x="9" y="3" width="6" height="6" rx="1" />
        <rect x="16" y="11" width="6" height="6" rx="1" />
        <path d="M8 10v4M11 9v6M14 14v4" />
      </svg>
    ),
  },
  {
    id: "audit-trail",
    label: "Audit Trail",
    description: "Full transparency across election logs",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
];

export default function LoginPage() {
  const year = new Date().getFullYear();

  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden>
        <div className={styles.blob1} />
        <div className={styles.blob2} />
      </div>

      <PublicAuthHeader showAboutLink />

      <div className={styles.main}>
        <section className={styles.hero} aria-labelledby="login-hero-title">
          <div className={styles.heroPattern} aria-hidden />
          <div className={styles.heroGlow} aria-hidden />
          <div className={styles.heroInner}>
            <div className={styles.heroLogoWrap}>
              <img
                src="/src/assets/evsu-ssg.jfif"
                alt=""
                className={styles.heroLogo}
                aria-hidden
              />
            </div>
            <h1 id="login-hero-title" className={styles.heroTitle}>
              One student. One verified vote.
            </h1>
            <p className={styles.heroSubtitle}>
              Verified sign in, secure ballot submission, and transparent
              election records for the campus community.
            </p>
            <ul className={styles.featureList}>
              {FEATURE_HIGHLIGHTS.map((feature) => (
                <li key={feature.id}>
                  <div className={styles.featureChip}>
                    <span className={styles.featureIcon}>{feature.icon}</span>
                    <span className={styles.featureText}>
                      <span className={styles.featureLabel}>
                        {feature.label}
                      </span>
                      <span className={styles.featureDesc}>
                        {feature.description}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className={styles.formColumn}>
          <LoginForm />
        </div>
      </div>

      <footer className={styles.footer}>
        © {year} EVSU Supreme Student Government · Online Voting System · For
        authorized use only
      </footer>
    </div>
  );
}

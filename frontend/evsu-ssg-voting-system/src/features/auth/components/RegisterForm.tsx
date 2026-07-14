import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  notifyApiError,
  notifySuccess,
} from '../../../shared/components/Notifications';

const REGISTRATION_SUCCESS_TITLE = 'Registration successful';
const REGISTRATION_SUCCESS_MESSAGE =
  'Your account has been created. You can now log in.';
import styles from './RegisterForm.module.css';

export default function RegisterForm() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    username: '',
    evsu_email: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.evsu_email.trim(),
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim(),
        last_name: form.last_name.trim(),
        password: form.password,
      });
      setForm((prev) => ({ ...prev, password: '' }));
      notifySuccess(REGISTRATION_SUCCESS_TITLE, REGISTRATION_SUCCESS_MESSAGE);
    } catch (err) {
      notifyApiError(
        err,
        'Registration failed',
        'Could not create your account. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <div className={styles.card}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.iconRing}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <div>
            <h1 className={styles.title}>REGISTER</h1>
            <p className={styles.subtitle}>Create your account.</p>
          </div>
        </div>

        <div className={styles.divider} />

        <form onSubmit={handleSubmit} className={styles.form} noValidate>

          {/* Row: Student ID */}
          <div className={styles.fieldGroup} style={{ animationDelay: '0.15s' }}>
            <label className={styles.label}>Student ID</label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
                </svg>
              </span>
              <input
                type="text"
                className={styles.input}
                placeholder="e.g. 2024-00001"
                value={form.username}
                onChange={e => handleChange('username', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Row: EVSU Email */}
          <div className={styles.fieldGroup} style={{ animationDelay: '0.19s' }}>
            <label className={styles.label}>EVSU Email <span className={styles.optional}>(optional)</span></label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <input
                type="email"
                className={styles.input}
                placeholder="yourname@evsu.edu.ph"
                value={form.evsu_email}
                onChange={e => handleChange('evsu_email', e.target.value)}
              />
            </div>
          </div>

          {/* Row: Name — 3 columns */}
          <div className={styles.nameRow}>
            <div className={styles.fieldGroup} style={{ animationDelay: '0.23s' }}>
              <label className={styles.label}>First Name</label>
              <input
                type="text"
                className={styles.input}
                placeholder="First"
                value={form.first_name}
                onChange={e => handleChange('first_name', e.target.value)}
                required
              />
            </div>
            <div className={styles.fieldGroup} style={{ animationDelay: '0.26s' }}>
              <label className={styles.label}>Middle <span className={styles.optional}>(opt.)</span></label>
              <input
                type="text"
                className={styles.input}
                placeholder="Middle"
                value={form.middle_name}
                onChange={e => handleChange('middle_name', e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup} style={{ animationDelay: '0.29s' }}>
              <label className={styles.label}>Last Name</label>
              <input
                type="text"
                className={styles.input}
                placeholder="Last"
                value={form.last_name}
                onChange={e => handleChange('last_name', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Row: Password */}
          <div className={styles.fieldGroup} style={{ animationDelay: '0.33s' }}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Create a strong password"
                value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                required
              />
              <button
                type="button"
                className={styles.toggleBtn}
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <p className={styles.loginText}>
              Already have an account? <a href="/" className={styles.loginLink}>Sign in</a>
            </p>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? <span className={styles.spinner} /> : (
                <>
                  CREATE ACCOUNT
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                  </svg>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
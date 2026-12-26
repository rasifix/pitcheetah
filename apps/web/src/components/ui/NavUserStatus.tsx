import { Link } from 'react-router-dom';
import buttonStyles from './Button.module.css';
import styles from './NavUserStatus.module.css';

export interface NavUserStatusProps {
  name: string;
  logoutLabel: string;
  profileLabel: string;
  loading?: boolean;
  onLogout: () => void;
  tone?: 'light' | 'dark';
}

export function NavUserStatus({
  name,
  logoutLabel,
  profileLabel,
  loading = false,
  onLogout,
  tone = 'light',
}: NavUserStatusProps) {
  return (
    <div
      className={`${styles.wrapper} ${tone === 'dark' ? styles.toneDark : ''}`}
      data-testid="nav-user-status"
    >
      <Link className={styles.name} to="/profile" aria-label={`${profileLabel}: ${name}`} title={profileLabel}>{name}</Link>
      <button
        type="button"
        className={styles.logoutBtn}
        aria-label={logoutLabel}
        title={logoutLabel}
        disabled={loading}
        aria-busy={loading || undefined}
        onClick={onLogout}
      >
        {loading ? <span className={buttonStyles.spinner} aria-hidden="true" /> : <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>}
      </button>
    </div>
  );
}

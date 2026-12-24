import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { AppHeader } from './AppHeader';
import { EmailVerificationBanner } from './EmailVerificationBanner';
import styles from './PublicShell.module.css';

export function PublicShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className={styles.page}>
      <AppHeader />

      <EmailVerificationBanner />

      <main className={styles.content}>{children}</main>

      <footer className={styles.footer} data-no-print="true">
        <div className={styles.footerInner}>
          <span>{t.appName} — Jugendfussball-Turnierplattform</span>
          <div className={styles.footerLinks}>
            <a href="/datenschutzerklaerung.html" className={styles.footerLink}>
              {t.nav.privacyPolicy}
            </a>
            <a href="/agb.html" className={styles.footerLink}>
              {t.nav.terms}
            </a>
            <Link to="/desk/login" className={styles.footerLink}>
              {t.nav.desk} →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

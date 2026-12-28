import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline, NavigationBar } from '../../components/ui';
import { useDemoSession } from './useDemoSession';
import styles from './DemoShell.module.css';

export function DemoShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const location = useLocation();
  const { activeSamplePreset, loadSample, resetDemo } = useDemoSession();

  const navLinks = [
    {
      to: '/demo',
      label: t.demo.navHub,
      active: location.pathname === '/demo',
    },
    {
      to: '/demo/scorekeeper',
      label: t.demo.navScorekeeper,
      active: location.pathname === '/demo/scorekeeper',
    },
    {
      to: '/demo/speaker',
      label: t.demo.navSpeaker,
      active: location.pathname === '/demo/speaker',
    },
    {
      to: '/demo/tv',
      label: t.demo.navTv,
      active: location.pathname === '/demo/tv',
    },
    {
      to: '/demo/visitor',
      label: t.demo.navVisitor,
      active: location.pathname === '/demo/visitor',
    },
  ];

  return (
    <div>
      <NavigationBar
        tone="desk"
        brandTo="/demo"
        brandName={t.appName}
        areaTag={t.demo.areaTag}
        menuOpenLabel={t.common.openMenu}
        menuCloseLabel={t.common.closeMenu}
        links={navLinks}
        rightSlot={
          <Button variant="secondary" size="sm" onClick={resetDemo}>
            {t.demo.resetBtn}
          </Button>
        }
        mobileMenuFooter={(closeMenu) => (
          <Button
            variant="secondary"
            size="md"
            fullWidth
            onClick={() => {
              resetDemo();
              closeMenu();
            }}
          >
            {t.demo.resetBtn}
          </Button>
        )}
      />

      <div className={styles.banner} role="status">
        <div className={styles.bannerInner}>
          <div className={styles.bannerLead}>
            <Badge tone="warning">{t.demo.bannerBadge}</Badge>
            <span className={styles.bannerText}>{t.demo.bannerText}</span>
          </div>
          <Inline gap={2} wrap>
            <div
              className={styles.presetSwitcher}
              role="group"
              aria-label={t.demo.switchTournamentAria}
            >
              <button
                type="button"
                className={`${styles.presetBtn} ${activeSamplePreset === 'standard' ? styles.presetBtnActive : ''}`}
                aria-pressed={activeSamplePreset === 'standard'}
                onClick={() => loadSample('standard')}
              >
                {t.demo.sampleStandardShort}
              </button>
              <button
                type="button"
                className={`${styles.presetBtn} ${activeSamplePreset === 'large' ? styles.presetBtnActive : ''}`}
                aria-pressed={activeSamplePreset === 'large'}
                onClick={() => loadSample('large')}
              >
                {t.demo.sampleLargeShort}
              </button>
            </div>
            <Button variant="ghost" size="sm" onClick={resetDemo}>
              {t.demo.resetBtn}
            </Button>
          </Inline>
        </div>
      </div>

      <main className={styles.main}>{children}</main>
    </div>
  );
}

import { Badge } from '../components/ui';
import { useDemoSession } from '../features/demo';
import { TvDisplayView, tvDisplayStyles } from '../features/tv';
import { useI18n } from '../i18n/I18nContext';

export function DemoTvPage() {
  const { t } = useI18n();
  const { tvSnapshot, resetDemo } = useDemoSession();

  return (
    <TvDisplayView
      snapshot={tvSnapshot}
      exitTo="/demo"
      exitLabel={t.demo.backToHub}
      qrUrl={`${window.location.origin}/demo`}
      topBarExtra={<Badge tone="warning">{t.demo.tvDemoBadge}</Badge>}
      bottomBarExtra={
        <button
          type="button"
          className={tvDisplayStyles.tvButton}
          onClick={resetDemo}
        >
          {t.demo.resetBtn}
        </button>
      }
    />
  );
}

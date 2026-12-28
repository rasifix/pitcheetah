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
      exit={{ to: '/demo', label: t.demo.backToHub }}
      qrUrl={`${window.location.origin}/demo`}
      extras={{
        topBar: <Badge tone="warning">{t.demo.tvDemoBadge}</Badge>,
        bottomBar: (
          <button
            type="button"
            className={tvDisplayStyles.tvButton}
            onClick={resetDemo}
          >
            {t.demo.resetBtn}
          </button>
        ),
      }}
    />
  );
}

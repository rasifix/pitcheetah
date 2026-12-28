import { useDemoSession } from '../features/demo';
import { SpeakerView } from '../features/speaker';
import { useI18n } from '../i18n/I18nContext';

export function DemoSpeakerPage() {
  const { t } = useI18n();
  const { state, deskView } = useDemoSession();

  return (
    <SpeakerView
      navigation={{
        eventName: state.event.name,
        backTo: '/demo',
        backLabel: t.demo.backToHub,
        scorekeeperTo: '/demo/scorekeeper',
      }}
      deskData={deskView}
      rosters={state.rosters}
    />
  );
}

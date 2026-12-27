import { useDemoSession } from '../features/demo';
import { ScorekeeperView } from '../features/scorekeeper';
import { useI18n } from '../i18n/I18nContext';

export function DemoScorekeeperPage() {
  const { t } = useI18n();
  const {
    state,
    deskView,
    error,
    startRound,
    completeRound,
    updateMatch,
  } = useDemoSession();

  return (
    <ScorekeeperView
      eventName={state.event.name}
      backTo="/demo"
      backLabel={t.demo.backToHub}
      speakerTo="/demo/speaker"
      deskData={deskView}
      serverError={error}
      onStartRound={startRound}
      onCompleteRound={completeRound}
      onUpdateMatch={updateMatch}
    />
  );
}

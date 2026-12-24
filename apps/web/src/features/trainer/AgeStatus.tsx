import { checkSfvPlayerAge } from '@pitcheetah/shared/domain/sfv';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, CheckCircle } from '../../components/ui';

export function AgeStatus({
  status,
}: {
  status: ReturnType<typeof checkSfvPlayerAge>;
}) {
  const { s2 } = useI18n();
  const w = s2.organizer.wizard;
  if (status === 'ELIGIBLE') {
    return <CheckCircle label={s2.organizer.ageOk} />;
  }
  if (status === 'YOUNGER_PLAYING_UP') {
    return <Badge tone="primary">{w.ageYoungerPlayingUp}</Badge>;
  }
  return <Badge tone="warning">{w.ageInvalidWarning}</Badge>;
}

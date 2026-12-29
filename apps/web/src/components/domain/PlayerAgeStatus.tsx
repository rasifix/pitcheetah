import { checkSfvPlayerAge } from '@pitcheetah/shared/domain/sfv';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, CheckCircle } from '../ui';

export function PlayerAgeStatus({
  status,
}: {
  status: ReturnType<typeof checkSfvPlayerAge>;
}) {
  const { t } = useI18n();
  if (status === 'ELIGIBLE') {
    return <CheckCircle label={t.organizer.ageOk} />;
  }
  if (status === 'YOUNGER_PLAYING_UP') {
    return (
      <Badge tone="primary">{t.organizer.wizard.ageYoungerPlayingUp}</Badge>
    );
  }
  return <Badge tone="warning">{t.organizer.wizard.ageInvalidWarning}</Badge>;
}

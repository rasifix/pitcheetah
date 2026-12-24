import { Button, Card, CardBody, Inline, Stack, Text } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

export function ScorekeeperCompletionNotice({ onViewStandings }: { onViewStandings: () => void }) {
  const { t } = useI18n();
  return <Card tone="highlight"><CardBody><Inline justify="between" wrap gap={4}><Stack gap={1}><Text as="h2" size="lg" weight="bold">{t.desk.tournamentCompleteTitle}</Text><Text size="sm" tone="muted">{t.desk.tournamentCompleteSubtitle}</Text></Stack><Button variant="primary" onClick={onViewStandings}>{t.desk.viewStandings}</Button></Inline></CardBody></Card>;
}

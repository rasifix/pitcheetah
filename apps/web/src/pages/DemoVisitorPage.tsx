import { useState } from 'react';
import {
  Badge,
  Container,
  PageHeader,
  Stack,
} from '../components/ui';
import { formatTournamentLabel } from '../components/domain/formatHelpers';
import { resolveDtoMatches } from '../api/projections';
import { PublicTournamentSchedule } from '../features/public-tournament/PublicTournamentSchedule';
import { computeDemoTvSnapshot, useDemoSession } from '../features/demo';
import { useI18n } from '../i18n/I18nContext';

export function DemoVisitorPage() {
  const { t } = useI18n();
  const { state } = useDemoSession();
  const [selectedTeamId, setSelectedTeamId] = useState('ALL');
  const snapshot = computeDemoTvSnapshot(state);
  const resolvedMatches = resolveDtoMatches(
    snapshot,
    snapshot.groupStandings ?? [],
  );

  return (
    <Container size="md">
      <Stack gap={4}>
        <PageHeader
          backTo="/demo"
          backLabel={t.demo.backToHub}
          eyebrow={t.demo.visitorEyebrow}
          title={formatTournamentLabel(state.tournament, t)}
          subtitle={`${state.event.name} · ${state.event.clubName} · ${state.event.venue}`}
          meta={<Badge tone="live">{t.common.live}</Badge>}
        />
        <PublicTournamentSchedule
          snapshot={snapshot}
          resolvedMatches={resolvedMatches}
          selectedTeamId={selectedTeamId}
          onSelectedTeamChange={setSelectedTeamId}
        />
      </Stack>
    </Container>
  );
}

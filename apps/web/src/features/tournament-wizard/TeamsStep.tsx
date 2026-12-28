import { useI18n } from '../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CardHeader,
  ChoiceCard,
  Grid,
  Stack,
  Text,
} from '../../components/ui';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater } from './wizardTypes';
import type { ReactNode } from 'react';
import { TEAM_PRESETS } from './presets';

export function TeamsStep({
  draft,
  onUpdateDraft,
  footerNav,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qTeamsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qTeamsSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Grid columns={4} gap={2}>
          {TEAM_PRESETS.map((n) => (
            <ChoiceCard
              key={n}
              compact
              title={String(n)}
              selected={draft.maxTeams === n}
              onClick={() => updateDraft('maxTeams', n)}
            />
          ))}
        </Grid>
      </CardBody>
      {footerNav}
    </Card>
  );
}

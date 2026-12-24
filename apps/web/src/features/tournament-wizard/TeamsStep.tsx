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
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';
import { TEAM_PRESETS } from './presets';

export function TeamsStep({
  model,
  footerNav,
}: {
  model: Pick<WizardModel, 'draft' | 'updateDraft'>;
  footerNav: ReactNode;
}) {
  const { s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, updateDraft } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qTeamsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qTeamsSubtitle}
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

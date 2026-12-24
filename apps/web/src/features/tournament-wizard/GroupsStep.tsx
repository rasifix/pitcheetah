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

export function GroupsStep({
  model,
  footerNav,
}: {
  model: Pick<
    WizardModel,
    'draft' | 'updateDraft' | 'validGroupCounts' | 'formatDistribution'
  >;
  footerNav: ReactNode;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, updateDraft, validGroupCounts, formatDistribution } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qGroupsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qGroupsSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          <Grid
            columns={
              (validGroupCounts.length >= 4
                ? 4
                : validGroupCounts.length === 3
                  ? 3
                  : validGroupCounts.length === 2
                    ? 2
                    : 1) as 1 | 2 | 3 | 4
            }
            gap={3}
          >
            {validGroupCounts.map((g) => (
              <ChoiceCard
                key={g}
                title={`${g} ${g === 1 ? t.common.group : w.groupsCountUnit}`}
                meta={formatDistribution(draft.maxTeams, g)}
                selected={draft.groupCount === g}
                onClick={() => updateDraft('groupCount', g)}
              />
            ))}
          </Grid>
        </Stack>
      </CardBody>
      {footerNav}
    </Card>
  );
}

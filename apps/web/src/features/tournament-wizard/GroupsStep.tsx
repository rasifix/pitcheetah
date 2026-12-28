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

export function GroupsStep({
  draft,
  onUpdateDraft,
  validGroupCounts,
  formatDistribution,
  footerNav,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  validGroupCounts: number[];
  formatDistribution: (teams: number, groups: number) => string;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qGroupsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qGroupsSubtitle}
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
                title={`${g} ${g === 1 ? t.fields.group : t.fields.groups}`}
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

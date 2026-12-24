import type { Group, Team } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Inline,
  Stack,
  Text,
} from '../ui';

export interface GroupPreviewGridProps {
  groups: Group[];
  teams: Team[];
}

export function GroupPreviewGrid({ groups, teams }: GroupPreviewGridProps) {
  const { t, s2 } = useI18n();
  if (groups.length === 0) return null;

  const teamsById = new Map(teams.map((tm) => [tm.id, tm]));
  const columns = (
    groups.length >= 4
      ? 4
      : groups.length === 3
        ? 3
        : groups.length === 2
          ? 2
          : 1
  ) as 1 | 2 | 3 | 4;

  return (
    <Stack gap={3}>
      <Inline justify="between" wrap gap={2}>
        <Text as="h3" size="base" weight="bold">
          {s2.organizer.groupsPreviewHeading}
        </Text>
        <Badge tone="neutral">
          {groups.length}{' '}
          {groups.length === 1
            ? t.common.group
            : s2.organizer.wizard.groupsCountUnit}
        </Badge>
      </Inline>

      <Grid columns={columns} gap={3}>
        {groups.map((grp) => (
          <Card key={grp.id}>
            <CardHeader>
              <Text as="h4" size="sm" weight="bold">
                {t.common.group} {grp.name}
              </Text>
              <Badge tone="neutral">{grp.teamIds.length}</Badge>
            </CardHeader>
            <CardBody compact>
              <Stack gap={2}>
                {grp.teamIds.map((tid, idx) => {
                  const tm = teamsById.get(tid);
                  return (
                    <Inline key={tid} gap={2}>
                      <Text as="span" size="xs" tone="subtle" tabular>
                        {idx + 1}.
                      </Text>
                      <Text as="span" size="sm" weight="semibold">
                        {tm?.name ?? tid}
                      </Text>
                    </Inline>
                  );
                })}
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}

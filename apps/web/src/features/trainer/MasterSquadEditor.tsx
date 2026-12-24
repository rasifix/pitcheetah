import { formatFullTeamName } from '@pitcheetah/shared/domain/sfv';
import { useDeleteTrainerTeam } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  AccordionItem,
  Alert,
  Badge,
  Button,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { TrainerTeam } from '../../api/types';
import { MasterSquadTable } from './MasterSquadTable';
import { AddSquadPlayer } from './AddSquadPlayer';

export function MasterSquadEditor({
  tm,
  isOpen,
  setExpandedTeamId,
}: {
  tm: TrainerTeam;
  isOpen: boolean;
  setExpandedTeamId: (id: string | null) => void;
}) {
  const { t, ta } = useI18n();
  const deleteTeam = useDeleteTrainerTeam();
  const displayName = formatFullTeamName(tm.clubName, tm.teamSuffix);
  return (
    <AccordionItem
      open={isOpen}
      data-testid={`trainer-team-squad-${tm.id}`}
      onToggle={() => {
        setExpandedTeamId(isOpen ? null : tm.id);
      }}
      header={
        <>
          <Text as="span" size="base" weight="bold">
            {displayName}
          </Text>
          <Badge tone="category">{t.categories[tm.sfvCategory]}</Badge>
          <Badge tone={isOpen ? 'primary' : 'neutral'}>
            {ta.squadCountBadge.replace('{count}', String(tm.players.length))}
          </Badge>
        </>
      }
    >
      <Stack gap={4}>
        {deleteTeam.error && <Alert tone="danger">{deleteTeam.error.message}</Alert>}
          <Inline justify="between" wrap gap={2}>
          <Text size="sm" weight="bold">
            {displayName} — {ta.squadHeading}
          </Text>
          <Button
            variant="ghost"
            size="sm"
            loading={deleteTeam.isPending}
            onClick={() => {
              deleteTeam.mutate(tm.id, { onSuccess: () => setExpandedTeamId(null) });
            }}
          >
            {ta.deleteTeamBtn}
          </Button>
        </Inline>
        <Alert tone="info">{ta.squadEmptyHint}</Alert>
        <AddSquadPlayer tm={tm} />
        <MasterSquadTable tm={tm} />
      </Stack>
    </AccordionItem>
  );
}

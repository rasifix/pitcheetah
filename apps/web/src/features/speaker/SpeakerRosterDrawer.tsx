import type { ReactNode } from 'react';
import type { SpeakerPlayer } from '@pitcheetah/shared/domain/types';
import {
  Alert,
  Drawer,
  EmptyState,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

export interface SpeakerRosterDrawerProps {
  open: boolean;
  teamName?: string;
  players: SpeakerPlayer[];
  rosterStatusNode?: ReactNode;
  onClose: () => void;
}

export function SpeakerRosterDrawer({
  open,
  teamName,
  players,
  rosterStatusNode,
  onClose,
}: SpeakerRosterDrawerProps) {
  const { t } = useI18n();

  const rosterColumns: TableColumn<SpeakerPlayer>[] = [
    {
      key: 'jersey',
      header: t.fields.jerseyNumber,
      numeric: true,
      render: (p) => (
        <Text as="span" weight="bold" tabular>
          #{p.jerseyNumber}
        </Text>
      ),
    },
    {
      key: 'name',
      header: t.desk.playerNameHeader,
      render: (p) => `${p.firstName} ${p.lastName}`,
    },
  ];

  return (
    <Drawer
      open={open}
      title={teamName ?? t.desk.speakerRosterDrawerTitle}
      subtitle={t.desk.speakerRosterDrawerTitle}
      closeLabel={t.actions.close}
      onClose={onClose}
    >
      <Stack gap={4}>
        <Alert tone="info">{t.desk.speakerRosterPrivacyNote}</Alert>
        {rosterStatusNode ??
          (players.length === 0 ? (
            <EmptyState title={t.desk.speakerNoPlayers} />
          ) : (
            <Table
              columns={rosterColumns}
              rows={players}
              rowKey={(p) => p.id}
            />
          ))}
      </Stack>
    </Drawer>
  );
}

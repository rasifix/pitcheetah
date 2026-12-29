import { useState } from 'react';
import { Grid, Stack } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import {
  createEventBasicsDraft,
  EventBasicsCard,
  type EventBasicsDraft,
} from './EventBasicsCard';
import { OrganizerAccess } from './OrganizerAccess';
import { DeskAccess, type RotatedDeskCredentials } from './DeskAccess';

export function SettingsTab({
  event,
  active,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
  setActionError: (message: string | null) => void;
}) {
  const [basicsDraft, setBasicsDraft] = useState<EventBasicsDraft | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [rotatedDeskCreds, setRotatedDeskCreds] =
    useState<RotatedDeskCredentials | null>(null);

  if (!active) return null;
  return (
    <Stack gap={5}>
      <EventBasicsCard
        event={event}
        draft={basicsDraft}
        onStartEdit={() => setBasicsDraft(createEventBasicsDraft(event))}
        onChange={(patch) =>
          setBasicsDraft((current) =>
            current ? { ...current, ...patch } : current,
          )
        }
        onCancel={() => setBasicsDraft(null)}
      />

      <Grid columns={2} gap={5}>
        <OrganizerAccess
          event={event}
          inviteEmail={inviteEmail}
          onInviteEmailChange={setInviteEmail}
          setActionError={setActionError}
        />
        <DeskAccess
          event={event}
          rotatedDeskCreds={rotatedDeskCreds}
          onRotatedDeskCreds={setRotatedDeskCreds}
        />
      </Grid>
    </Stack>
  );
}

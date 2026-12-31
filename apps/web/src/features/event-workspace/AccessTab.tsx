import { useState } from 'react';
import { Grid } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { DeskAccess, type RotatedDeskCredentials } from './DeskAccess';
import { OrganizerAccess } from './OrganizerAccess';

export function AccessTab({
  event,
  active,
  setActionError,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
  setActionError: (message: string | null) => void;
}) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [rotatedDeskCreds, setRotatedDeskCreds] =
    useState<RotatedDeskCredentials | null>(null);

  if (!active) return null;
  return (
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
  );
}

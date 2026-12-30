import { PilotInvitationFlow, useEmailLinkToken } from '../features/auth';

export function PilotInvitationPage() {
  const token = useEmailLinkToken();
  return <PilotInvitationFlow token={token} />;
}

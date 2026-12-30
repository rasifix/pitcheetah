import { OrganizerInvitationFlow, useEmailLinkToken } from '../features/auth';

export function InvitationPage() {
  const token = useEmailLinkToken();
  return <OrganizerInvitationFlow token={token} />;
}

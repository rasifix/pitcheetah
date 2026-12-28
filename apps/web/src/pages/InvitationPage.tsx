import { useSearchParams } from 'react-router-dom';
import { OrganizerInvitationFlow } from '../features/auth';

export function InvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  return <OrganizerInvitationFlow token={token} />;
}

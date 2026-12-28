import { useSearchParams } from 'react-router-dom';
import { PilotInvitationFlow } from '../features/auth';

export function PilotInvitationPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  return <PilotInvitationFlow token={token} />;
}

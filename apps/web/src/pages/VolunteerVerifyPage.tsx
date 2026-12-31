import { useEmailLinkToken } from '../features/auth';
import { VolunteerVerifyFlow } from '../features/volunteers';

export function VolunteerVerifyPage() {
  const token = useEmailLinkToken();
  return <VolunteerVerifyFlow token={token} />;
}

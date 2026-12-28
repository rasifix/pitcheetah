import { useSearchParams } from 'react-router-dom';
import { EmailVerificationFlow } from '../features/auth';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  return <EmailVerificationFlow token={token} />;
}

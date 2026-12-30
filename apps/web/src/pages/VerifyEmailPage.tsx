import { EmailVerificationFlow, useEmailLinkToken } from '../features/auth';

export function VerifyEmailPage() {
  const token = useEmailLinkToken();
  return <EmailVerificationFlow token={token} />;
}

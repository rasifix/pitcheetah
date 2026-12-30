import { ResetPasswordForm, useEmailLinkToken } from '../features/auth';

export function ResetPasswordPage() {
  const token = useEmailLinkToken();
  return <ResetPasswordForm token={token} />;
}

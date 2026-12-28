import { useSearchParams } from 'react-router-dom';
import { ResetPasswordForm } from '../features/auth';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  return <ResetPasswordForm token={token} />;
}

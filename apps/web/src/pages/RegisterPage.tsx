import { Navigate, useSearchParams } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import {
  buildAuthPath,
  RegisterForm,
  resolveSafeRedirect,
} from '../features/auth';

export function RegisterPage() {
  const { data: user, isLoading } = useCurrentUser();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const pilotInvitationToken =
    searchParams.get('pilotInvitationToken') ?? undefined;
  const redirectTo = resolveSafeRedirect(rawRedirect, '/trainer');
  const loginHref = buildAuthPath('/login', rawRedirect);

  if (!isLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <RegisterForm
      redirectTo={redirectTo}
      loginHref={loginHref}
      pilotInvitationToken={pilotInvitationToken}
    />
  );
}

import { Navigate, useSearchParams } from 'react-router-dom';
import { useCurrentUser } from '../api/queries';
import { buildAuthPath, LoginForm, resolveSafeRedirect } from '../features/auth';

export function LoginPage() {
  const { data: user, isLoading } = useCurrentUser();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectTo = resolveSafeRedirect(rawRedirect, '/trainer');
  const registerHref = buildAuthPath('/register', rawRedirect);

  if (!isLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  return <LoginForm redirectTo={redirectTo} registerHref={registerHref} />;
}

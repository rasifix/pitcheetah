import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import type { OAuthAuthorizeRequestParams } from '../api/client';
import { useCurrentUser } from '../api/queries';
import { buildAuthPath, OAuthAuthorizeFlow } from '../features/auth';
import { useI18n } from '../i18n/I18nContext';
import { Alert, Container, PageHeader, Text } from '../components/ui';

function parseOAuthParams(
  searchParams: URLSearchParams,
): OAuthAuthorizeRequestParams | null {
  const clientId = searchParams.get('client_id')?.trim() ?? '';
  const redirectUri = searchParams.get('redirect_uri')?.trim() ?? '';
  const responseType = searchParams.get('response_type')?.trim() ?? '';
  const codeChallenge = searchParams.get('code_challenge')?.trim() ?? '';
  const codeChallengeMethod =
    searchParams.get('code_challenge_method')?.trim() ?? '';

  if (
    !clientId ||
    !redirectUri ||
    responseType !== 'code' ||
    !codeChallenge ||
    codeChallengeMethod !== 'S256'
  ) {
    return null;
  }

  const scope = searchParams.get('scope')?.trim() || undefined;
  const state = searchParams.get('state') || undefined;
  const resource = searchParams.get('resource')?.trim() || undefined;

  return {
    clientId,
    redirectUri,
    responseType: 'code',
    codeChallenge,
    codeChallengeMethod: 'S256',
    ...(scope ? { scope } : {}),
    ...(state ? { state } : {}),
    ...(resource ? { resource } : {}),
  };
}

export function OAuthAuthorizePage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const currentUser = useCurrentUser();

  if (currentUser.isLoading) {
    return (
      <Container size="sm">
        <Text tone="muted">{t.directory.loading}</Text>
      </Container>
    );
  }

  if (!currentUser.data) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={buildAuthPath('/login', returnTo)} replace />;
  }

  const parsedRequest = parseOAuthParams(searchParams);

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="sm"
        eyebrow={t.appName}
        title={t.oauth.title}
        subtitle={t.oauth.subtitle}
      />
      <Container size="sm">
        {parsedRequest ? (
          <OAuthAuthorizeFlow
            key={`${parsedRequest.clientId}-${parsedRequest.codeChallenge}`}
            request={parsedRequest}
          />
        ) : (
          <Alert tone="danger">{t.oauth.invalidRequest}</Alert>
        )}
      </Container>
    </>
  );
}

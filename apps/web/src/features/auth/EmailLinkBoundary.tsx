import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const TokenContext = createContext('');

export function useEmailLinkToken() {
  return useContext(TokenContext);
}

export function readEmailToken(url: Pick<Location, 'hash' | 'search'>) {
  const fragment = new URLSearchParams(url.hash.slice(1));
  const query = new URLSearchParams(url.search);
  return (fragment.get('token') ?? query.get('token') ?? '').trim();
}

const pilotPath = '/pilot-invitations';
const destinations = new Set(['/invitations', '/verify-email', '/reset-password', '/survey', '/shifts/verify', pilotPath]);

// Scope the token to one flow, including pilot sign-in and registration.
// Leaving the flow unmounts this provider and discards the token.
export function EmailLinkBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();
  const path = location.pathname;
  const query = new URLSearchParams(location.search);
  const isAuthPage = path === '/login' || path === '/register';
  const redirect = query.get('redirect') ?? '';
  const legacyPilot = redirect.startsWith('/pilot-invitations?');
  const continuesPilot = isAuthPage && (
    legacyPilot || redirect === pilotPath || query.has('pilotInvitationToken')
  );
  if (!continuesPilot && !destinations.has(path)) return children;

  let token = readEmailToken(location);
  if (continuesPilot) {
    token = query.get('pilotInvitationToken') ?? token;
    if (legacyPilot) token = readEmailToken(new URL(redirect, 'https://pitcheetah.local'));
    query.set('redirect', pilotPath);
  }
  const clean = query.has('token') || query.has('pilotInvitationToken') ||
    new URLSearchParams(location.hash.slice(1)).has('token') || legacyPilot;
  query.delete('token');
  query.delete('pilotInvitationToken');
  return (
    <EmailLinkSession key={continuesPilot ? pilotPath : path} initialToken={token}>
      {clean ? <Navigate replace to={{ pathname: path, search: query.toString() }} /> : children}
    </EmailLinkSession>
  );
}

function EmailLinkSession({ initialToken, children }: { initialToken: string; children: ReactNode }) {
  const [token] = useState(initialToken);
  return <TokenContext.Provider value={token}>{children}</TokenContext.Provider>;
}

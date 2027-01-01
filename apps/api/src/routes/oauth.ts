import type { FastifyInstance, FastifyReply } from 'fastify';
import {
  OAUTH_SCOPES,
  oauthAuthorizationDecisionSchema,
  oauthAuthorizationRequestSchema,
  oauthClientRegistrationBodySchema,
  oauthRevokeRequestSchema,
  oauthTokenRequestSchema,
  parseOAuthScopeString,
} from '@pitcheetah/shared';
import type {
  OAuthAuthorizationPreviewDto,
  OAuthAuthorizationServerMetadataDto,
  OAuthGrantSummaryDto,
  OAuthScope,
  OAuthTokenResponseDto,
} from '@pitcheetah/shared';
import type { OAuthGrantDoc, UserDoc } from '../db/types.js';
import { ApiError, parseWithSchema } from '../lib/errors.js';
import { limitOAuthAccess } from '../lib/rateLimits.js';
import {
  OAUTH_ACCESS_TOKEN_TTL_SECONDS,
  generateId,
  generateOpaqueToken,
  hashToken,
  signOAuthAccessToken,
  verifyOAuthAccessToken,
  verifyPkceS256,
} from '../lib/security.js';
import type { RouteDeps } from '../services/domainSync.js';
import { requireUserSession, requireVerifiedUser } from './identity.js';

const AUTH_CODE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function getIssuer(deps: RouteDeps): string {
  return deps.config.APP_BASE_URL.replace(/\/+$/, '');
}

function sendOAuthError(
  reply: FastifyReply,
  error:
    | 'invalid_request'
    | 'invalid_client'
    | 'invalid_grant'
    | 'unauthorized_client'
    | 'unsupported_grant_type'
    | 'invalid_scope',
  errorDescription: string,
) {
  reply.header('Cache-Control', 'no-store');
  reply.header('Pragma', 'no-cache');
  return reply.code(400).send({
    error,
    error_description: errorDescription,
  });
}

function filterEligibleScopes(user: UserDoc, scopes: OAuthScope[]): OAuthScope[] {
  return scopes.filter((scope) => {
    if (scope === 'organizer:draft' && user.canCreateEvents !== true) {
      return false;
    }
    return true;
  });
}

function toGrantSummaryDto(grant: OAuthGrantDoc): OAuthGrantSummaryDto {
  return {
    id: grant._id,
    clientId: grant.clientId,
    clientName: grant.clientName,
    scopes: grant.scopes,
    createdAt: grant.createdAt,
    ...(grant.lastUsedAt ? { lastUsedAt: grant.lastUsedAt } : {}),
    expiresAt: grant.expiresAt,
  };
}

function resolveRequestedScopes(
  rawScope: string | undefined,
  user: UserDoc,
): OAuthScope[] {
  if (!rawScope || !rawScope.trim()) {
    return user.canCreateEvents === true
      ? ['trainer:read', 'trainer:register', 'organizer:read', 'organizer:draft']
      : ['trainer:read', 'trainer:register'];
  }
  const { scopes, invalidScopes } = parseOAuthScopeString(rawScope);
  if (invalidScopes.length > 0 || scopes.length === 0) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      `Ungültiger OAuth-Scope: ${invalidScopes.join(', ') || '(leer)'}.`,
    );
  }
  return scopes;
}

export async function registerOAuthRoutes(
  app: FastifyInstance,
  deps: RouteDeps,
): Promise<void> {
  // GET /.well-known/oauth-authorization-server (RFC 8414)
  app.get('/.well-known/oauth-authorization-server', async (_request, reply) => {
    const issuer = getIssuer(deps);
    reply.header('Cache-Control', 'public, max-age=300');
    const metadata: OAuthAuthorizationServerMetadataDto = {
      issuer,
      authorization_endpoint: `${issuer}/oauth/authorize`,
      token_endpoint: `${issuer}/api/oauth/token`,
      registration_endpoint: `${issuer}/api/oauth/register`,
      revocation_endpoint: `${issuer}/api/oauth/revoke`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      scopes_supported: [...OAUTH_SCOPES],
    };
    return metadata;
  });

  // POST /api/oauth/register (RFC 7591 Dynamic Client Registration — public PKCE clients)
  app.post('/api/oauth/register', async (request, reply) => {
    await limitOAuthAccess(deps, request.ip, 'register');
    const body = parseWithSchema(
      oauthClientRegistrationBodySchema,
      request.body,
    );

    const nowIso = new Date().toISOString();
    const clientId = generateId('oauth_client');
    const clientName = body.client_name?.trim() || 'MCP Client';
    const grantTypes: Array<'authorization_code' | 'refresh_token'> =
      body.grant_types && body.grant_types.length > 0
        ? body.grant_types
        : ['authorization_code', 'refresh_token'];

    await deps.db.oauthClients.insert({
      _id: clientId,
      clientName,
      redirectUris: body.redirect_uris,
      grantTypes,
      responseTypes: ['code'],
      tokenEndpointAuthMethod: 'none',
      createdAt: nowIso,
    });

    return reply.code(201).send({
      client_id: clientId,
      client_name: clientName,
      redirect_uris: body.redirect_uris,
      grant_types: grantTypes,
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      client_id_issued_at: Math.floor(Date.now() / 1000),
    });
  });

  // POST /api/oauth/authorization-previews — Cookie-authenticated consent preview
  app.post('/api/oauth/authorization-previews', async (request) => {
    const user = await requireUserSession(request, deps);
    const body = parseWithSchema(oauthAuthorizationRequestSchema, request.body);

    const client = await deps.db.oauthClients.findById(body.clientId);
    if (!client || !client.redirectUris.includes(body.redirectUri)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Unbekannter OAuth-Client oder nicht registrierte Redirect-URI.',
      );
    }

    const requested = resolveRequestedScopes(body.scope, user);
    const preview: OAuthAuthorizationPreviewDto = {
      clientId: client._id,
      clientName: client.clientName,
      redirectUri: body.redirectUri,
      ...(body.resource ? { resource: body.resource } : {}),
      requestedScopes: requested.map((scope) => {
        if (scope === 'organizer:draft' && user.canCreateEvents !== true) {
          return {
            scope,
            eligible: false,
            ineligibleReason:
              'Erfordert eine angenommene Pilot-Einladung zum Erstellen von Anlässen.',
          };
        }
        return { scope, eligible: true };
      }),
      user: {
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
        canCreateEvents: Boolean(user.canCreateEvents),
      },
    };
    return preview;
  });

  // POST /api/oauth/authorizations — Cookie-authenticated + CSRF consent approval/denial
  app.post('/api/oauth/authorizations', async (request) => {
    await limitOAuthAccess(deps, request.ip, 'authorize');
    const user = await requireVerifiedUser(request, deps);
    const body = parseWithSchema(
      oauthAuthorizationDecisionSchema,
      request.body,
    );

    const client = await deps.db.oauthClients.findById(body.clientId);
    if (!client || !client.redirectUris.includes(body.redirectUri)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Unbekannter OAuth-Client oder nicht registrierte Redirect-URI.',
      );
    }

    const redirect = new URL(body.redirectUri);
    if (body.decision === 'DENY') {
      redirect.searchParams.set('error', 'access_denied');
      redirect.searchParams.set(
        'error_description',
        'The user denied the authorization request.',
      );
      if (body.state) redirect.searchParams.set('state', body.state);
      return { redirectUrl: redirect.toString() };
    }

    const requested = resolveRequestedScopes(body.scope, user);
    const eligible = filterEligibleScopes(user, requested);
    const approved =
      body.approvedScopes && body.approvedScopes.length > 0
        ? eligible.filter((s) => body.approvedScopes!.includes(s))
        : eligible;

    if (approved.length === 0) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Mindestens eine gültige Berechtigung muss ausgewählt werden.',
      );
    }

    const now = Date.now();
    const rawCode = generateOpaqueToken();
    await deps.db.oauthAuthorizationCodes.insert({
      _id: generateId('oauth_code'),
      codeHash: hashToken(rawCode),
      clientId: client._id,
      userId: user._id,
      redirectUri: body.redirectUri,
      codeChallenge: body.codeChallenge,
      scopes: approved,
      ...(body.resource ? { resource: body.resource } : {}),
      expiresAt: new Date(now + AUTH_CODE_TTL_MS).toISOString(),
      createdAt: new Date(now).toISOString(),
    });

    redirect.searchParams.set('code', rawCode);
    if (body.state) redirect.searchParams.set('state', body.state);
    return { redirectUrl: redirect.toString() };
  });

  // POST /api/oauth/token — OAuth 2.1 Token Endpoint (PKCE S256 + Rotating Refresh Tokens)
  app.post('/api/oauth/token', async (request, reply) => {
    await limitOAuthAccess(deps, request.ip, 'token');
    reply.header('Cache-Control', 'no-store');
    reply.header('Pragma', 'no-cache');

    const parsed = oauthTokenRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return sendOAuthError(
        reply,
        'invalid_request',
        'Invalid OAuth 2.1 token request parameters.',
      );
    }
    const body = parsed.data;
    const issuer = getIssuer(deps);
    const now = Date.now();
    const nowIso = new Date(now).toISOString();

    if (body.grant_type === 'authorization_code') {
      if (!body.code || !body.redirect_uri || !body.code_verifier) {
        return sendOAuthError(
          reply,
          'invalid_request',
          'code, redirect_uri, and code_verifier are required.',
        );
      }

      const codeDoc = await deps.db.oauthAuthorizationCodes.consumeByCodeHash(
        hashToken(body.code),
        nowIso,
      );
      if (!codeDoc) {
        return sendOAuthError(
          reply,
          'invalid_grant',
          'Authorization code is invalid, expired, or already used.',
        );
      }

      if (
        codeDoc.clientId !== body.client_id ||
        codeDoc.redirectUri !== body.redirect_uri
      ) {
        return sendOAuthError(
          reply,
          'invalid_grant',
          'Authorization code does not match client_id or redirect_uri.',
        );
      }

      if (codeDoc.resource && body.resource && codeDoc.resource !== body.resource) {
        return sendOAuthError(
          reply,
          'invalid_grant',
          'Requested resource does not match authorization code resource.',
        );
      }

      if (!verifyPkceS256(body.code_verifier, codeDoc.codeChallenge)) {
        return sendOAuthError(
          reply,
          'invalid_grant',
          'PKCE code_verifier verification failed.',
        );
      }

      const [client, user] = await Promise.all([
        deps.db.oauthClients.findById(codeDoc.clientId),
        deps.db.users.findById(codeDoc.userId),
      ]);
      if (!client || !user || !user.emailVerified) {
        return sendOAuthError(
          reply,
          'invalid_grant',
          'Account or OAuth client is no longer eligible.',
        );
      }

      const effectiveScopes = filterEligibleScopes(user, codeDoc.scopes);
      if (effectiveScopes.length === 0) {
        return sendOAuthError(
          reply,
          'invalid_scope',
          'No eligible scopes remain for this account.',
        );
      }

      const grantId = generateId('oauth_grant');
      const refreshToken = generateOpaqueToken();
      const audience = codeDoc.resource ?? body.resource;

      await deps.db.oauthGrants.insert({
        _id: grantId,
        userId: user._id,
        clientId: client._id,
        clientName: client.clientName,
        scopes: effectiveScopes,
        ...(audience ? { resource: audience } : {}),
        refreshTokenHash: hashToken(refreshToken),
        previousRefreshTokenHashes: [],
        lastUsedAt: nowIso,
        expiresAt: new Date(now + REFRESH_TOKEN_TTL_MS).toISOString(),
        createdAt: nowIso,
      });

      const accessToken = await signOAuthAccessToken(
        {
          typ: 'oauth_access',
          sub: user._id,
          grantId,
          clientId: client._id,
          scopes: effectiveScopes,
          ...(audience ? { aud: audience } : {}),
        },
        deps.config.SESSION_SECRET,
        issuer,
      );

      const response: OAuthTokenResponseDto = {
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
        refresh_token: refreshToken,
        scope: effectiveScopes.join(' '),
      };
      return reply.code(200).send(response);
    }

    // grant_type === 'refresh_token'
    if (!body.refresh_token) {
      return sendOAuthError(
        reply,
        'invalid_request',
        'refresh_token is required.',
      );
    }

    const refreshHash = hashToken(body.refresh_token);
    const grant = await deps.db.oauthGrants.findByRefreshTokenHash(refreshHash);
    if (!grant) {
      // Refresh token reuse detection: if a previously rotated token is replayed, revoke the entire grant!
      const replayed =
        await deps.db.oauthGrants.findByPreviousRefreshTokenHash(refreshHash);
      if (replayed) {
        await deps.db.oauthGrants.revokeById(replayed._id, nowIso);
      }
      return sendOAuthError(
        reply,
        'invalid_grant',
        'Refresh token is invalid or revoked.',
      );
    }

    if (
      grant.revokedAt ||
      grant.expiresAt <= nowIso ||
      grant.clientId !== body.client_id
    ) {
      return sendOAuthError(
        reply,
        'invalid_grant',
        'Refresh token is expired, revoked, or bound to a different client.',
      );
    }

    const user = await deps.db.users.findById(grant.userId);
    if (!user || !user.emailVerified) {
      await deps.db.oauthGrants.revokeById(grant._id, nowIso);
      return sendOAuthError(
        reply,
        'invalid_grant',
        'Account is no longer active or verified.',
      );
    }

    const effectiveScopes = filterEligibleScopes(user, grant.scopes);
    if (effectiveScopes.length === 0) {
      await deps.db.oauthGrants.revokeById(grant._id, nowIso);
      return sendOAuthError(
        reply,
        'invalid_grant',
        'No eligible scopes remain for this grant.',
      );
    }

    const nextRefreshToken = generateOpaqueToken();
    const rotated = await deps.db.oauthGrants.rotateRefreshToken(
      grant._id,
      refreshHash,
      hashToken(nextRefreshToken),
      effectiveScopes,
      new Date(now + REFRESH_TOKEN_TTL_MS).toISOString(),
      nowIso,
    );
    if (!rotated) {
      await deps.db.oauthGrants.revokeById(grant._id, nowIso);
      return sendOAuthError(
        reply,
        'invalid_grant',
        'Refresh token rotation conflict; grant revoked.',
      );
    }

    const accessToken = await signOAuthAccessToken(
      {
        typ: 'oauth_access',
        sub: user._id,
        grantId: rotated._id,
        clientId: rotated.clientId,
        scopes: effectiveScopes,
        ...(rotated.resource ? { aud: rotated.resource } : {}),
      },
      deps.config.SESSION_SECRET,
      issuer,
    );

    const response: OAuthTokenResponseDto = {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
      refresh_token: nextRefreshToken,
      scope: effectiveScopes.join(' '),
    };
    return reply.code(200).send(response);
  });

  // POST /api/oauth/revoke (RFC 7009)
  app.post('/api/oauth/revoke', async (request, reply) => {
    await limitOAuthAccess(deps, request.ip, 'revoke');
    const parsed = oauthRevokeRequestSchema.safeParse(request.body);
    if (parsed.success) {
      const nowIso = new Date().toISOString();
      const tokenHash = hashToken(parsed.data.token);
      const byRefresh =
        (await deps.db.oauthGrants.findByRefreshTokenHash(tokenHash)) ??
        (await deps.db.oauthGrants.findByPreviousRefreshTokenHash(tokenHash));
      if (byRefresh) {
        await deps.db.oauthGrants.revokeById(byRefresh._id, nowIso);
      } else {
        const accessPayload = await verifyOAuthAccessToken(
          parsed.data.token,
          deps.config.SESSION_SECRET,
        );
        if (accessPayload) {
          await deps.db.oauthGrants.revokeById(accessPayload.grantId, nowIso);
        }
      }
    }
    return reply.code(200).send({ revoked: true });
  });

  // GET /api/users/me/oauth-grants — Cookie-only self-service list of connected AI/MCP apps
  app.get('/api/users/me/oauth-grants', async (request) => {
    const user = await requireUserSession(request, deps);
    const grants = await deps.db.oauthGrants.listActiveByUserId(
      user._id,
      new Date().toISOString(),
    );
    return { items: grants.map(toGrantSummaryDto) };
  });

  // DELETE /api/users/me/oauth-grants/:grantId — Cookie-only + CSRF revocation
  app.delete<{ Params: { grantId: string } }>(
    '/api/users/me/oauth-grants/:grantId',
    async (request, reply) => {
      const user = await requireUserSession(request, deps);
      const revoked = await deps.db.oauthGrants.revokeByIdForUser(
        request.params.grantId,
        user._id,
        new Date().toISOString(),
      );
      if (!revoked) {
        throw new ApiError(404, 'NOT_FOUND', 'Verbindung nicht gefunden.');
      }
      return reply.code(204).send();
    },
  );
}

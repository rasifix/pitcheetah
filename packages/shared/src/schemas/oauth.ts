import { z } from 'zod';

export const OAUTH_SCOPES = [
  'trainer:read',
  'trainer:register',
  'organizer:read',
  'organizer:draft',
] as const;

export type OAuthScope = (typeof OAUTH_SCOPES)[number];

export const oauthScopeSchema = z.enum(OAUTH_SCOPES);

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);

/**
 * OAuth 2.1 / RFC 8252 redirect URI check:
 * - Must be a valid URL without a fragment (#...)
 * - Allows https: (any non-empty host) or loopback http: (127.0.0.1, localhost, [::1])
 */
export function isAllowedOAuthRedirectUri(rawUri: string): boolean {
  if (!rawUri || rawUri.length > 2048 || rawUri.includes('#')) return false;
  try {
    const parsed = new URL(rawUri);
    if (parsed.username || parsed.password) return false;
    if (parsed.protocol === 'https:') {
      return Boolean(parsed.hostname);
    }
    if (parsed.protocol === 'http:') {
      return LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase());
    }
    return false;
  } catch {
    return false;
  }
}

export function parseOAuthScopeString(
  rawScope?: string,
): { scopes: OAuthScope[]; invalidScopes: string[] } {
  if (!rawScope || !rawScope.trim()) {
    return { scopes: [], invalidScopes: [] };
  }
  const seen = new Set<OAuthScope>();
  const invalid: string[] = [];
  for (const part of rawScope.trim().split(/\s+/)) {
    if ((OAUTH_SCOPES as readonly string[]).includes(part)) {
      seen.add(part as OAuthScope);
    } else if (part) {
      invalid.push(part);
    }
  }
  return {
    scopes: OAUTH_SCOPES.filter((s) => seen.has(s)),
    invalidScopes: invalid,
  };
}

export const oauthRedirectUriSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(isAllowedOAuthRedirectUri, {
    message:
      'redirect_uri must be an HTTPS URL or loopback HTTP URL without a fragment.',
  });

export const oauthClientRegistrationBodySchema = z.object({
  client_name: z.string().trim().min(1).max(120).optional(),
  redirect_uris: z.array(oauthRedirectUriSchema).min(1).max(10),
  grant_types: z
    .array(z.enum(['authorization_code', 'refresh_token']))
    .min(1)
    .max(2)
    .optional(),
  response_types: z.array(z.literal('code')).min(1).max(1).optional(),
  token_endpoint_auth_method: z.literal('none').optional(),
  scope: z.string().trim().max(256).optional(),
});

export const oauthAuthorizationRequestSchema = z.object({
  clientId: z.string().trim().min(1).max(128),
  redirectUri: oauthRedirectUriSchema,
  responseType: z.literal('code'),
  codeChallenge: z
    .string()
    .trim()
    .min(43)
    .max(128)
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid PKCE code_challenge'),
  codeChallengeMethod: z.literal('S256'),
  scope: z.string().trim().max(256).optional(),
  state: z.string().max(512).optional(),
  resource: z.string().trim().url().max(512).optional(),
});

export const oauthAuthorizationDecisionSchema =
  oauthAuthorizationRequestSchema.extend({
    decision: z.enum(['APPROVE', 'DENY']),
    approvedScopes: z.array(oauthScopeSchema).optional(),
  });

export const oauthTokenRequestSchema = z.object({
  grant_type: z.enum(['authorization_code', 'refresh_token']),
  client_id: z.string().trim().min(1).max(128),
  code: z.string().trim().min(1).max(256).optional(),
  redirect_uri: z.string().trim().max(2048).optional(),
  code_verifier: z.string().trim().min(43).max(128).optional(),
  refresh_token: z.string().trim().min(1).max(256).optional(),
  resource: z.string().trim().max(512).optional(),
});

export const oauthRevokeRequestSchema = z.object({
  token: z.string().trim().min(1).max(4096),
  token_type_hint: z.enum(['refresh_token', 'access_token']).optional(),
  client_id: z.string().trim().max(128).optional(),
});

export interface OAuthAuthorizationServerMetadataDto {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  registration_endpoint: string;
  revocation_endpoint: string;
  response_types_supported: ['code'];
  grant_types_supported: ['authorization_code', 'refresh_token'];
  code_challenge_methods_supported: ['S256'];
  token_endpoint_auth_methods_supported: ['none'];
  scopes_supported: OAuthScope[];
}

export interface OAuthAuthorizationPreviewScopeDto {
  scope: OAuthScope;
  eligible: boolean;
  ineligibleReason?: string;
}

export interface OAuthAuthorizationPreviewDto {
  clientId: string;
  clientName: string;
  redirectUri: string;
  resource?: string;
  requestedScopes: OAuthAuthorizationPreviewScopeDto[];
  user: {
    email: string;
    name: string;
    emailVerified: boolean;
    canCreateEvents: boolean;
  };
}

export interface OAuthGrantSummaryDto {
  id: string;
  clientId: string;
  clientName: string;
  scopes: OAuthScope[];
  createdAt: string;
  lastUsedAt?: string;
  expiresAt: string;
}

export interface OAuthTokenResponseDto {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  scope: string;
}

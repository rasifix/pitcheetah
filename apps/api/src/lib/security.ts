import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import type { OAuthScope } from '@pitcheetah/shared';
import { OAUTH_SCOPES } from '@pitcheetah/shared';
import type { FastifyReply } from 'fastify';
import { jwtVerify, SignJWT } from 'jose';

const scrypt = promisify(scryptCallback);

export const SESSION_COOKIE_NAME = '__session';
export const CSRF_HEADER_NAME = 'x-requested-with';
export const CSRF_HEADER_VALUE = 'pitcheetah';

const SCRYPT_KEY_LENGTH = 64;
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const OAUTH_ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

export interface OAuthAccessTokenPayload {
  typ: 'oauth_access';
  sub: string;
  grantId: string;
  clientId: string;
  scopes: OAuthScope[];
  aud?: string;
}

export interface UserSessionPayload {
  typ: 'user';
  sid: string;
  sub: string;
  email: string;
}

export interface DeskSessionPayload {
  typ: 'desk';
  eventId: string;
  tokenVersion: number;
}

export type SessionPayload = UserSessionPayload | DeskSessionPayload;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, SCRYPT_KEY_LENGTH)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function generateId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString('hex')}`;
}

export async function signSessionToken(
  payload: SessionPayload,
  secret: string,
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<SessionPayload | null> {
  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    if (
      payload.typ === 'user' &&
      typeof payload.sid === 'string' &&
      typeof payload.sub === 'string' &&
      typeof payload.email === 'string'
    ) {
      return { typ: 'user', sid: payload.sid, sub: payload.sub, email: payload.email };
    }
    if (
      payload.typ === 'desk' &&
      typeof payload.eventId === 'string' &&
      typeof payload.tokenVersion === 'number'
    ) {
      return {
        typ: 'desk',
        eventId: payload.eventId,
        tokenVersion: payload.tokenVersion,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function signOAuthAccessToken(
  payload: OAuthAccessTokenPayload,
  secret: string,
  issuer: string,
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  const jwt = new SignJWT({
    typ: payload.typ,
    sub: payload.sub,
    grantId: payload.grantId,
    clientId: payload.clientId,
    scopes: payload.scopes,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(issuer)
    .setIssuedAt()
    .setExpirationTime(`${OAUTH_ACCESS_TOKEN_TTL_SECONDS}s`);
  if (payload.aud) {
    jwt.setAudience(payload.aud);
  }
  return jwt.sign(key);
}

export async function verifyOAuthAccessToken(
  token: string,
  secret: string,
): Promise<OAuthAccessTokenPayload | null> {
  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    if (
      payload.typ !== 'oauth_access' ||
      typeof payload.sub !== 'string' ||
      typeof payload.grantId !== 'string' ||
      typeof payload.clientId !== 'string' ||
      !Array.isArray(payload.scopes)
    ) {
      return null;
    }
    const scopes = payload.scopes.filter(
      (s): s is OAuthScope =>
        typeof s === 'string' &&
        (OAUTH_SCOPES as readonly string[]).includes(s),
    );
    const aud =
      typeof payload.aud === 'string'
        ? payload.aud
        : Array.isArray(payload.aud) && typeof payload.aud[0] === 'string'
          ? payload.aud[0]
          : undefined;
    return {
      typ: 'oauth_access',
      sub: payload.sub,
      grantId: payload.grantId,
      clientId: payload.clientId,
      scopes,
      ...(aud ? { aud } : {}),
    };
  } catch {
    return null;
  }
}

export function verifyPkceS256(
  codeVerifier: string,
  expectedCodeChallenge: string,
): boolean {
  const computed = createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  const a = Buffer.from(computed);
  const b = Buffer.from(expectedCodeChallenge);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(authHeader.trim());
  return match ? match[1]! : null;
}

export function setSessionCookie(
  reply: FastifyReply,
  token: string,
  isProduction: boolean,
): void {
  reply.setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  reply: FastifyReply,
  isProduction: boolean,
): void {
  reply.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  });
}

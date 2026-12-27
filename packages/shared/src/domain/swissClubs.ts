import type { SwissClub } from './swissClubsData.js';
import type { SfvRegionalAssociation } from './types.js';

export type { SwissClub };

let swissClubsPromise: Promise<SwissClub[]> | undefined;

export function getSwissClubs(): Promise<SwissClub[]> {
  swissClubsPromise ??= import('./swissClubsData.js').then(
    (module) => module.SWISS_CLUBS,
  );
  return swissClubsPromise;
}

export function normalizeClubName(name: string): string {
  return name.trim().normalize('NFKC').toLocaleLowerCase('de-CH');
}

export async function findSwissClubs(
  query: string,
  limit = 8,
): Promise<SwissClub[]> {
  const normalized = normalizeClubName(query);
  if (!normalized) return [];

  const clubs = await getSwissClubs();
  return clubs.filter((club) =>
    normalizeClubName(club.name).includes(normalized),
  ).slice(0, limit);
}

export async function findSwissClubByName(
  name: string,
): Promise<SwissClub | undefined> {
  const normalized = normalizeClubName(name);
  if (!normalized) return undefined;

  const clubs = await getSwissClubs();
  const matches = clubs.filter(
    (club) => normalizeClubName(club.name) === normalized,
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export async function findSwissClubByNameAndNumber(
  name: string,
  sfvClubNumber: string,
): Promise<SwissClub | undefined> {
  const normalized = normalizeClubName(name);
  const clubs = await getSwissClubs();
  return clubs.find(
    (club) =>
      club.sfvClubNumber === sfvClubNumber &&
      normalizeClubName(club.name) === normalized,
  );
}

export async function findSwissClub(
  name: string | undefined,
  sfvClubNumber?: string,
): Promise<SwissClub | undefined> {
  if (!name) return undefined;
  return await (sfvClubNumber
    ? findSwissClubByNameAndNumber(name, sfvClubNumber)
    : findSwissClubByName(name));
}

export async function inferRegionalAssociation(
  clubName: string | undefined,
  sfvClubNumber?: string,
): Promise<SfvRegionalAssociation | undefined> {
  return (await findSwissClub(clubName, sfvClubNumber))?.regionalAssociation;
}

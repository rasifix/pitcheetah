import { describe, expect, it } from 'vitest';
import {
  findSwissClub,
  findSwissClubs,
  inferRegionalAssociation,
  getSwissClubs,
} from '../swissClubs';
import { SFV_REGIONAL_ASSOCIATIONS } from '../sfv';

describe('Swiss club metadata', () => {
  it('loads the extracted clubs and normalizes Fribourg and Valais source codes', async () => {
    const SWISS_CLUBS = await getSwissClubs();
    expect(SWISS_CLUBS).toHaveLength(1371);
    expect(
      new Set(SWISS_CLUBS.map((club) => club.regionalAssociation)),
    ).toEqual(new Set(SFV_REGIONAL_ASSOCIATIONS));
    expect(
      SWISS_CLUBS.filter((club) => club.sourceAssociationCode === 'FFV').every(
        (club) => club.regionalAssociation === 'AFF',
      ),
    ).toBe(true);
    expect(
      SWISS_CLUBS.filter((club) => club.sourceAssociationCode === 'WFV').every(
        (club) => club.regionalAssociation === 'AVF',
      ),
    ).toBe(true);
  });

  it('keeps same-name clubs distinct and infers their association by SFV number', async () => {
    const suggestions = await findSwissClubs('FC Gossau');
    expect(suggestions).toHaveLength(2);
    expect(await findSwissClub('FC Gossau')).toBeUndefined();
    expect(await inferRegionalAssociation('FC Gossau')).toBeUndefined();
    expect((await findSwissClub(' FC GOSSAU ', '11076'))?.regionalAssociation).toBe(
      'FVRZ',
    );
    expect(await inferRegionalAssociation('FC Gossau', '12334')).toBe('OFV');
  });

  it('matches club suggestions without case or surrounding whitespace sensitivity', async () => {
    expect((await findSwissClubs('  sc MÜNCHENBUCHSEE'))[0]?.name).toBe(
      'SC Münchenbuchsee',
    );
    expect(await inferRegionalAssociation('sc münchenbuchsee')).toBe('FVBJ');
  });
});

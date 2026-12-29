import { useEffect, useState } from 'react';
import {
  inferRegionalAssociation,
  normalizeClubName,
  type SwissClub,
} from '@pitcheetah/shared/domain/swissClubs';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';

export function useDerivedRegionalAssociation(
  clubName: string,
  sfvClubNumber?: string,
  selectedClub?: SwissClub,
): SfvRegionalAssociation | undefined {
  const normalized = normalizeClubName(clubName);
  const directMatch =
    selectedClub &&
    normalizeClubName(selectedClub.name) === normalized &&
    (!sfvClubNumber || selectedClub.sfvClubNumber === sfvClubNumber)
      ? selectedClub.regionalAssociation
      : undefined;

  const key = `${normalized}|${sfvClubNumber ?? ''}`;
  const [resolved, setResolved] = useState<{
    key: string;
    association?: SfvRegionalAssociation;
  } | null>(null);

  useEffect(() => {
    if (!normalized || directMatch) return;
    let active = true;
    void inferRegionalAssociation(clubName, sfvClubNumber).then(
      (association) => {
        if (active) setResolved({ key, association });
      },
    );
    return () => {
      active = false;
    };
  }, [clubName, sfvClubNumber, normalized, directMatch, key]);

  if (directMatch) return directMatch;
  return normalized && resolved?.key === key
    ? resolved.association
    : undefined;
}

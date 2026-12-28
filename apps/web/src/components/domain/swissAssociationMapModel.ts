import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import { SWISS_REGIONAL_MAP_SHAPES } from '@pitcheetah/shared/domain/swissMap';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';

export function toggleAssociationSelection(
  selected: SfvRegionalAssociation[],
  assoc: SfvRegionalAssociation,
): SfvRegionalAssociation[] {
  if (selected.includes(assoc)) {
    return selected.filter((a) => a !== assoc);
  }
  const next = [...selected, assoc];
  return SFV_REGIONAL_ASSOCIATIONS.filter((a) => next.includes(a));
}

export function orderAssociationShapes(
  selected: SfvRegionalAssociation[],
  hovered: SfvRegionalAssociation | null,
) {
  return [...SWISS_REGIONAL_MAP_SHAPES].sort((a, b) => {
    const rank = (id: SfvRegionalAssociation) =>
      id === hovered ? 2 : selected.includes(id) ? 1 : 0;
    return rank(a.id) - rank(b.id);
  });
}

export function joinClassNames(...parts: Array<string | false>): string {
  return parts.filter(Boolean).join(' ');
}

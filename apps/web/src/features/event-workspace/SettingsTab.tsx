import { useState } from 'react';
import type { OrganizerEventDetailDto } from '../../api/types';
import {
  createEventBasicsDraft,
  EventBasicsCard,
  type EventBasicsDraft,
} from './EventBasicsCard';

export function SettingsTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const [basicsDraft, setBasicsDraft] = useState<EventBasicsDraft | null>(null);

  if (!active) return null;
  return (
    <EventBasicsCard
      event={event}
      draft={basicsDraft}
      onStartEdit={() => setBasicsDraft(createEventBasicsDraft(event))}
      onChange={(patch) =>
        setBasicsDraft((current) =>
          current ? { ...current, ...patch } : current,
        )
      }
      onCancel={() => setBasicsDraft(null)}
    />
  );
}

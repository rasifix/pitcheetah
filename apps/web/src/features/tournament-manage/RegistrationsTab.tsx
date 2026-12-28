import { useState } from 'react';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  EmptyState,
  Inline,
  Stack,
  Tabs,
  Text,
} from '../../components/ui';
import type {
  ApiRegistrationDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { RegistrationCard } from './RegistrationCard';
import { CoachModal } from './CoachModal';
import { ManualRegistrationModal } from './ManualRegistrationModal';
import type {
  ManualRegistrationActions,
  RegistrationMutationActions,
  TournamentStatusFlags,
} from './types';

type RegFilter =
  | 'ACTIVE'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PAID'
  | 'WAITLISTED'
  | 'NO_SHOW'
  | 'CANCELLED';

export function RegistrationsTab({
  tournament,
  registrations,
  registrationsLoading,
  statusFlags,
  registrationActions,
  manualAdd,
  active,
}: {
  tournament: OrganizerTournamentDto;
  registrations: ApiRegistrationDto[];
  registrationsLoading: boolean;
  statusFlags: TournamentStatusFlags;
  registrationActions: RegistrationMutationActions;
  manualAdd: ManualRegistrationActions;
  active: boolean;
}) {
  const { t } = useI18n();
  const { isFull, hasStarted, capacityFullMsg } = statusFlags;
  const [regFilter, setRegFilter] = useState<RegFilter>('ACTIVE');
  const [manualOpen, setManualOpen] = useState(false);
  const [editing, setEditing] = useState<ApiRegistrationDto | null>(null);

  const activeRegs = registrations.filter((r) => r.status !== 'CANCELLED');
  const noShowCount = registrations.filter((r) => r.status === 'NO_SHOW').length;
  const cancelledCount = registrations.filter(
    (r) => r.status === 'CANCELLED',
  ).length;
  const filteredRegs = registrations.filter((r) =>
    regFilter === 'ACTIVE' ? r.status !== 'CANCELLED' : r.status === regFilter,
  );

  return (
    <>
      {active && (
        <Stack gap={4}>
          <Inline justify="between" wrap gap={3}>
            <Tabs
              activeId={regFilter}
              onChange={setRegFilter}
              items={[
                {
                  id: 'ACTIVE',
                  label: t.common.allStatuses,
                  count: activeRegs.length,
                },
                {
                  id: 'PENDING',
                  label: t.registrationStatuses.PENDING,
                  count: registrations.filter((r) => r.status === 'PENDING')
                    .length,
                },
                {
                  id: 'CONFIRMED',
                  label: t.registrationStatuses.CONFIRMED,
                  count: registrations.filter((r) => r.status === 'CONFIRMED')
                    .length,
                },
                {
                  id: 'PAID',
                  label: t.registrationStatuses.PAID,
                  count: registrations.filter((r) => r.status === 'PAID')
                    .length,
                },
                {
                  id: 'WAITLISTED',
                  label: t.registrationStatuses.WAITLISTED,
                  count: registrations.filter((r) => r.status === 'WAITLISTED')
                    .length,
                },
                ...(noShowCount > 0
                  ? [
                      {
                        id: 'NO_SHOW' as const,
                        label: t.registrationStatuses.NO_SHOW,
                        count: noShowCount,
                      },
                    ]
                  : []),
                {
                  id: 'CANCELLED',
                  label: t.registrationStatuses.CANCELLED,
                  count: cancelledCount,
                },
              ]}
            />
            <Button
              variant="primary"
              size="sm"
              onClick={() => setManualOpen(true)}
            >
              {t.organizer.addTeamManualBtn}
            </Button>
          </Inline>

          {isFull && <Alert tone="warning">{capacityFullMsg}</Alert>}

          {registrationsLoading ? (
            <Text tone="muted">{t.common.loadingRegistrations}</Text>
          ) : filteredRegs.length === 0 ? (
            <EmptyState title={t.fields.registrations} />
          ) : (
            <Stack gap={3}>
              {filteredRegs.map((reg) => (
                <RegistrationCard
                  key={reg.id}
                  isFull={isFull}
                  hasStarted={hasStarted}
                  tournament={tournament}
                  reg={reg}
                  actions={registrationActions}
                  onEdit={setEditing}
                />
              ))}
            </Stack>
          )}
        </Stack>
      )}
      {manualOpen && (
        <ManualRegistrationModal
          isFull={isFull}
          capacityFullMsg={capacityFullMsg}
          manualAdd={manualAdd}
          onClose={() => setManualOpen(false)}
        />
      )}
      {editing && (
        <CoachModal
          reg={editing}
          busy={registrationActions.isPending}
          error={registrationActions.error}
          onSave={(patch) =>
            registrationActions.onUpdateCoach(editing.id, patch, () =>
              setEditing(null),
            )
          }
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

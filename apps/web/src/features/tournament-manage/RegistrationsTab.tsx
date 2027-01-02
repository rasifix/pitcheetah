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
import {
  summarizeRegistrations,
  type RegistrationFilter,
} from './registrationFilters';

export function RegistrationsTab({
  tournament,
  list,
  statusFlags,
  mutations,
  active,
}: {
  tournament: OrganizerTournamentDto;
  list: {
    items: ApiRegistrationDto[];
    isLoading: boolean;
  };
  statusFlags: TournamentStatusFlags;
  mutations: {
    registration: RegistrationMutationActions;
    manualAdd: ManualRegistrationActions;
  };
  active: boolean;
}) {
  const { t } = useI18n();
  const { items: registrations, isLoading: registrationsLoading } = list;
  const { registration: registrationActions, manualAdd } = mutations;
  const { isFull, hasStarted, isCancelled, capacityFullMsg } = statusFlags;
  const [regFilter, setRegFilter] = useState<RegistrationFilter>(() =>
    isCancelled ? 'CANCELLED' : 'ACTIVE',
  );
  const [manualOpen, setManualOpen] = useState(false);
  const [editing, setEditing] = useState<ApiRegistrationDto | null>(null);

  const {
    activeCount,
    pendingCount,
    confirmedCount,
    paidCount,
    waitlistedCount,
    noShowCount,
    cancelledCount,
    filteredRegs,
  } = summarizeRegistrations(registrations, regFilter);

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
                  count: activeCount,
                },
                {
                  id: 'PENDING',
                  label: t.registrationStatuses.PENDING,
                  count: pendingCount,
                },
                {
                  id: 'CONFIRMED',
                  label: t.registrationStatuses.CONFIRMED,
                  count: confirmedCount,
                },
                {
                  id: 'PAID',
                  label: t.registrationStatuses.PAID,
                  count: paidCount,
                },
                {
                  id: 'WAITLISTED',
                  label: t.registrationStatuses.WAITLISTED,
                  count: waitlistedCount,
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
            {!isCancelled && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setManualOpen(true)}
              >
                {t.organizer.addTeamManualBtn}
              </Button>
            )}
          </Inline>

          {!isCancelled && isFull && (
            <Alert tone="warning">{capacityFullMsg}</Alert>
          )}

          {registrationsLoading ? (
            <Text tone="muted">{t.common.loadingRegistrations}</Text>
          ) : filteredRegs.length === 0 ? (
            <EmptyState title={t.fields.registrations} />
          ) : (
            <Stack gap={3}>
              {filteredRegs.map((reg) => (
                <RegistrationCard
                  key={reg.id}
                  flags={{ isFull, hasStarted, isCancelled }}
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

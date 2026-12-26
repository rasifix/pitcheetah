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
import type { Management } from './useTournamentManagement';
import { RegistrationCard } from './RegistrationCard';
import { CoachModal } from './CoachModal';
import {
  ManualRegistrationModal,
  type ManualStatus,
} from './ManualRegistrationModal';
import type { ApiRegistrationDto } from '../../api/types';

type RegFilter =
  | 'ACTIVE'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PAID'
  | 'WAITLISTED'
  | 'NO_SHOW'
  | 'CANCELLED';

export function RegistrationsTab({
  isFull,
  updateReg,
  handleApiError,
  tournament,
  hasStarted,
  registrations,
  registrationsLoading,
  capacityFullMsg,
  addManualReg,
  active,
}: Pick<
  Management,
  | 'isFull'
  | 'updateReg'
  | 'handleApiError'
  | 'tournament'
  | 'hasStarted'
  | 'registrations'
  | 'registrationsLoading'
  | 'capacityFullMsg'
  | 'addManualReg'
> & { active: boolean }) {
  const { t } = useI18n();
  const [regFilter, setRegFilter] = useState<RegFilter>('ACTIVE');

  const [manualOpen, setManualOpen] = useState(false);
  const [mStatus, setMStatus] = useState<ManualStatus>('PENDING');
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
              onClick={() => {
                setMStatus(isFull ? 'WAITLISTED' : 'PENDING');
                setManualOpen(true);
              }}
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
                  isFull={isFull}
                  updateReg={updateReg}
                  handleApiError={handleApiError}
                  tournament={tournament}
                  hasStarted={hasStarted}
                  key={reg.id}
                  reg={reg}
                  onEdit={setEditing}
                />
              ))}
            </Stack>
          )}
        </Stack>
      )}
      <ManualRegistrationModal
        addManualReg={addManualReg}
        isFull={isFull}
        capacityFullMsg={capacityFullMsg}
        handleApiError={handleApiError}
        manualOpen={manualOpen}
        setManualOpen={setManualOpen}
        mStatus={mStatus}
        setMStatus={setMStatus}
      />
      {editing && (
        <CoachModal
          updateReg={updateReg}
          handleApiError={handleApiError}
          reg={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

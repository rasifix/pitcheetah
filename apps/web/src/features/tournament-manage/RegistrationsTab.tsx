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
  const { t, s2 } = useI18n();
  const [regFilter, setRegFilter] = useState<
    'ALL' | 'PENDING' | 'CONFIRMED' | 'PAID' | 'WAITLISTED' | 'CANCELLED'
  >('ALL');

  // Manual team modal state
  const [manualOpen, setManualOpen] = useState(false);
  const [mStatus, setMStatus] = useState<ManualStatus>('PENDING');
  const [editing, setEditing] = useState<ApiRegistrationDto | null>(null);
  const filteredRegs = registrations.filter((r) =>
    regFilter === 'ALL' ? true : r.status === regFilter,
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
                  id: 'ALL',
                  label: t.common.allStatuses,
                  count: registrations.length,
                },
                {
                  id: 'PENDING',
                  label: s2.regStatus.PENDING,
                  count: registrations.filter((r) => r.status === 'PENDING')
                    .length,
                },
                {
                  id: 'CONFIRMED',
                  label: s2.regStatus.CONFIRMED,
                  count: registrations.filter((r) => r.status === 'CONFIRMED')
                    .length,
                },
                {
                  id: 'PAID',
                  label: s2.regStatus.PAID,
                  count: registrations.filter((r) => r.status === 'PAID')
                    .length,
                },
                {
                  id: 'WAITLISTED',
                  label: s2.regStatus.WAITLISTED,
                  count: registrations.filter((r) => r.status === 'WAITLISTED')
                    .length,
                },
                {
                  id: 'CANCELLED',
                  label: s2.regStatus.CANCELLED,
                  count: registrations.filter((r) => r.status === 'CANCELLED')
                    .length,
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
              {s2.organizer.addTeamManualBtn}
            </Button>
          </Inline>

          {isFull && <Alert tone="warning">{capacityFullMsg}</Alert>}

          {registrationsLoading ? (
            <Text tone="muted">{s2.organizer.loadingRegistrations}</Text>
          ) : filteredRegs.length === 0 ? (
            <EmptyState title={s2.organizer.tTabRegistrations} />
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

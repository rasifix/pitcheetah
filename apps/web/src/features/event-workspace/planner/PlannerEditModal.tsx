import { useMemo, useState } from 'react';
import { calculateTournamentDurationMinutes } from '@pitcheetah/shared/domain/planner';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import type { Tournament } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../../i18n/I18nContext';
import { Alert, Button, Modal, Stack } from '../../../components/ui';
import { formatDurationHoursMinutes } from '../../../components/domain/formatHelpers';
import { TournamentFormFields } from '../../../components/domain/TournamentFormFields';
import type {
  PlannerDraftItem,
  EventSchedulePlannerProps,
  PlannerActions,
} from './types';
import { tournamentFields } from './plannerItems';

export interface PlannerEditScheduleContext {
  items: PlannerDraftItem[];
  days: string[];
  startDate: string;
  endDate: string;
}

export interface PlannerEditModalActions {
  getDisplayName: PlannerActions['getDisplayName'];
  onUpdateItem: EventSchedulePlannerProps['onUpdateItem'];
  onClose: () => void;
}

export function PlannerEditModal({
  item,
  schedule,
  ruleTemplates,
  actions,
}: {
  item: PlannerDraftItem;
  schedule: PlannerEditScheduleContext;
  ruleTemplates?: EventSchedulePlannerProps['ruleTemplates'];
  actions: PlannerEditModalActions;
}) {
  const { items, days, startDate, endDate } = schedule;
  const { getDisplayName, onUpdateItem, onClose: closeEditModal } = actions;
  const { t } = useI18n();
  const editingId = item.id;
  const [editDraft, setEditDraft] = useState(() => tournamentFields(item));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const canSaveEdit =
    !item.locked &&
    editDraft.strengthLevels.length > 0 &&
    editDraft.maxTeams >= 1 &&
    editDraft.maxTeams <= 16 &&
    editDraft.fieldCount >= 1 &&
    editDraft.playTimeMinutes >= 5 &&
    editDraft.playTimeMinutes <= 45 &&
    editDraft.pauseMinutes >= 0 &&
    editDraft.maxSquadSize >= 1;
  const handleSaveEdit = async () => {
    if (!canSaveEdit || saving) return;
    setFailed(false);
    setSaving(true);
    const result = onUpdateItem(editingId, {
      ...editDraft,
      customName: getDisplayName(editDraft),
    });
    if (result && !(await result)) {
      setSaving(false);
      setFailed(true);
      return;
    }
    closeEditModal();
  };

  const originalDurationMin = calculateTournamentDurationMinutes(item);
  const editedDurationMin = calculateTournamentDurationMinutes(editDraft);
  const editedGuidelines = evaluateTournamentTimeGuidelines({
    id: editingId,
    ...editDraft,
  });
  const durationDelta = editedDurationMin - originalDurationMin;

  // Tournament projections for overlap check inside edit modal
  const existingTournaments: Tournament[] = useMemo(
    () =>
      items.map((it) => ({
        ...it,
        eventId: 'planner',
        confirmedTeamsCount: 0,
        schedulePublished: Boolean(it.locked),
        registrationOpen: true,
        registrationStatus: 'OPEN',
        registrations: [],
        teams: [],
        groups: [],
        matches: [],
      })),
    [items],
  );
  return (
    <Modal
      open
      busy={saving}
      title={t.organizer.planner.editModalTitle}
      closeLabel={t.actions.close}
      onClose={closeEditModal}
      footer={
        <>
          <Button variant="secondary" size="sm" disabled={saving} onClick={closeEditModal}>
            {t.actions.close}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={saving}
            disabled={!canSaveEdit}
            onClick={handleSaveEdit}
          >
            {t.actions.applyChanges}
          </Button>
        </>
      }
    >
      <Stack gap={4}>
        {failed && <Alert tone="danger">{t.common.actionFailed}</Alert>}
        <Alert
          tone={
            editedGuidelines?.hasWarning
              ? 'warning'
              : durationDelta < 0
                ? 'success'
                : 'info'
          }
        >
          <strong>{t.organizer.planner.durationChangeLabel}:</strong>{' '}
          {formatDurationHoursMinutes(originalDurationMin)} →{' '}
          <strong>{formatDurationHoursMinutes(editedDurationMin)}</strong>
          {durationDelta !== 0 &&
            ` (${durationDelta > 0 ? '+' : ''}${durationDelta} min)`}
          {editedGuidelines && (
            <>
              {' · '}
              {t.organizer.timeGuidelines.summaryStats
                .replace('{min}', String(editedGuidelines.minPlayTimeMinutes))
                .replace(
                  '{presence}',
                  formatDurationHoursMinutes(
                    editedGuidelines.maxPresenceMinutes,
                  ),
                )}
            </>
          )}
        </Alert>

        <TournamentFormFields
          value={editDraft}
          onChange={setEditDraft}
          ruleTemplates={ruleTemplates}
          disabled={saving}
          scheduleContext={{
            existingTournaments,
            excludeTournamentId: editingId,
            eventDays: days,
            minDate: startDate,
            maxDate: endDate,
          }}
        />
      </Stack>
    </Modal>
  );
}

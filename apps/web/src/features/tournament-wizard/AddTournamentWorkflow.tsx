import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateTournament } from '../../api/queries';
import type { OrganizerEventDetailDto } from '../../api/types';
import { useToast } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentWizard } from './TournamentWizard';

export function AddTournamentWorkflow({
  event,
  initialTemplateId,
}: {
  event: OrganizerEventDetailDto;
  initialTemplateId?: string;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const [action, setAction] = useState<'another' | 'finish'>('finish');
  const createTournament = useCreateTournament(event.id);
  const navigate = useNavigate();

  return (
    <TournamentWizard
      header={{
        breadcrumbs: [
          { to: '/organizer', label: t.organizer.dashboardTitle },
          { to: `/organizer/events/${event.id}`, label: event.name },
          { label: t.organizer.newTournamentBreadcrumb },
        ],
        title: t.organizer.addTournamentTitle,
      }}
      context={{
        defaultEntryFeeChf:
          event.defaultEntryFeeChf ?? event.tournaments[0]?.entryFeeChf,
        existingTournaments: event.tournaments,
        initialTemplateId,
      }}
      saveState={{
        pendingAction: createTournament.isPending ? action : undefined,
        saveError: createTournament.error?.message,
      }}
      onSaveAndAddAnother={(tournamentInput, onSuccess) => {
        setAction('another');
        createTournament.mutate(tournamentInput, {
          onSuccess: () => {
            notifySuccess(t.common.changesSaved);
            onSuccess();
          },
        });
      }}
      onSaveAndFinish={(tournamentInput) => {
        setAction('finish');
        createTournament.mutate(tournamentInput, {
          onSuccess: () => {
            notifySuccess(t.common.changesSaved);
            navigate(`/organizer/events/${event.id}?tab=planner`);
          },
        });
      }}
    />
  );
}

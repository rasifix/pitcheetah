import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Modal } from '../../components/ui';
import type { Management } from './useTournamentManagement';

export function PurgePlayerListsModal({
  purgePlayerLists,
  handleApiError,
  purgeOpen,
  setPurgeOpen,
}: Pick<Management, 'purgePlayerLists' | 'handleApiError'> & {
  purgeOpen: boolean;
  setPurgeOpen: (open: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <Modal busy={purgePlayerLists.isPending}
      open={purgeOpen}
      title={t.organizer.purgeNowBtn}
      closeLabel={t.actions.close}
      onClose={() => setPurgeOpen(false)}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={purgePlayerLists.isPending}
            onClick={() => setPurgeOpen(false)}
          >
            {t.actions.close}
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={purgePlayerLists.isPending}
            onClick={() => {
              purgePlayerLists.mutate(undefined, {
                onSuccess: () => setPurgeOpen(false),
                onError: handleApiError,
              });
            }}
          >
            {t.organizer.purgeNowBtn}
          </Button>
        </>
      }
    >
      {purgePlayerLists.error && <Alert tone="danger">{purgePlayerLists.error.message}</Alert>}
      <Alert tone="danger">{t.organizer.purgeConfirmPrompt}</Alert>
    </Modal>
  );
}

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
  const { t, s2 } = useI18n();
  return (
    <Modal busy={purgePlayerLists.isPending}
      open={purgeOpen}
      title={s2.organizer.purgeNowBtn}
      closeLabel={t.common.close}
      onClose={() => setPurgeOpen(false)}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={purgePlayerLists.isPending}
            onClick={() => setPurgeOpen(false)}
          >
            {t.common.close}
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
            {s2.organizer.purgeNowBtn}
          </Button>
        </>
      }
    >
      {purgePlayerLists.error && <Alert tone="danger">{purgePlayerLists.error.message}</Alert>}
      <Alert tone="danger">{s2.organizer.purgeConfirmPrompt}</Alert>
    </Modal>
  );
}

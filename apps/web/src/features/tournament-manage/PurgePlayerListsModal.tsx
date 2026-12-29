import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Modal } from '../../components/ui';

export function PurgePlayerListsModal({
  open,
  busy,
  error,
  onConfirm,
  onClose,
}: {
  open: boolean;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Modal
      busy={busy}
      open={open}
      title={t.organizer.purgeNowBtn}
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={onClose}
          >
            {t.actions.cancel}
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={busy}
            onClick={onConfirm}
          >
            {t.organizer.purgeNowBtn}
          </Button>
        </>
      }
    >
      {error && <Alert tone="danger">{error}</Alert>}
      <Alert tone="danger">{t.organizer.purgeConfirmPrompt}</Alert>
    </Modal>
  );
}

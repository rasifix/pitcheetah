import type { ReactNode } from 'react';
import { Alert } from './Alert';
import { Button } from './Button';
import { Inline, Stack } from './Layout';
import { Modal } from './Modal';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  confirmVariant?: 'danger' | 'primary';
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  cancelLabel,
  confirmVariant = 'danger',
  busy = false,
  error = null,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      busy={busy}
      title={title}
      closeLabel={cancelLabel}
      onClose={onClose}
      footer={
        <Inline gap={2} justify="end">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            loading={busy}
            disabled={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </Inline>
      }
    >
      <Stack gap={3}>
        {error && <Alert tone="danger">{error}</Alert>}
        {children}
      </Stack>
    </Modal>
  );
}

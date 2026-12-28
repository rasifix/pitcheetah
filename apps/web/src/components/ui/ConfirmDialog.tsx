import type { ReactNode } from 'react';
import { Alert } from './Alert';
import { Button } from './Button';
import { Inline, Stack } from './Layout';
import { Modal } from './Modal';

export interface ConfirmDialogAction {
  label: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
}

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  confirm: ConfirmDialogAction;
  cancelLabel: string;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  children: ReactNode;
}

export function ConfirmDialog({
  open,
  title,
  confirm,
  cancelLabel,
  busy = false,
  error = null,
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
            variant={confirm.variant ?? 'danger'}
            loading={busy}
            disabled={busy}
            onClick={confirm.onConfirm}
          >
            {confirm.label}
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

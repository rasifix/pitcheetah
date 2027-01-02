import { useState } from 'react';
import { Alert, ConfirmDialog, Stack, Text, Textarea } from '../ui';

export interface CancellationDialogCopy {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  reasonLabel: string;
  reasonPlaceholder: string;
  warningText?: string;
  refundsNote?: string;
}

export interface CancellationDialogState {
  busy: boolean;
  error: string | null;
}

export interface CancellationConfirmDialogProps {
  open: boolean;
  copy: CancellationDialogCopy;
  state: CancellationDialogState;
  onConfirm: (reason: string | undefined) => void;
  onClose: () => void;
}

export function CancellationConfirmDialog({
  open,
  copy,
  state,
  onConfirm,
  onClose,
}: CancellationConfirmDialogProps) {
  const [reason, setReason] = useState('');

  const handleClose = () => {
    setReason('');
    onClose();
  };

  return (
    <ConfirmDialog
      open={open}
      busy={state.busy}
      title={copy.title}
      confirm={{
        label: copy.confirmLabel,
        variant: 'danger',
        onConfirm: () => {
          const trimmed = reason.trim();
          onConfirm(trimmed || undefined);
        },
      }}
      cancelLabel={copy.cancelLabel}
      error={state.error}
      onClose={handleClose}
    >
      <Stack gap={3}>
        {copy.warningText && <Alert tone="danger">{copy.warningText}</Alert>}
        <Text size="sm">{copy.body}</Text>
        {copy.refundsNote && <Alert tone="warning">{copy.refundsNote}</Alert>}
        <Textarea
          label={copy.reasonLabel}
          placeholder={copy.reasonPlaceholder}
          value={reason}
          maxLength={500}
          rows={3}
          onChange={(e) => setReason(e.target.value)}
        />
      </Stack>
    </ConfirmDialog>
  );
}

import { useState } from 'react';
import type { EventShiftConfigView, ShiftCoverageSummary } from '@pitcheetah/shared';
import {
  usePurgeShiftVolunteers,
  useRotateShiftSignupToken,
  useUpdateShiftPlan,
} from '../../../api/queries';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../../components/ui';
import { buildUnlistedShiftSignupUrl, formatDateCH } from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

interface ShiftShareBarProps {
  eventId: string;
  config: EventShiftConfigView;
  summary: ShiftCoverageSummary;
  onExportCsv: () => void;
  onPrintPdf: () => void;
}

export function ShiftShareBar({
  eventId,
  config,
  summary,
  onExportCsv,
  onPrintPdf,
}: ShiftShareBarProps) {
  const { t } = useI18n();
  const toast = useToast();
  const updatePlan = useUpdateShiftPlan(eventId);
  const rotateToken = useRotateShiftSignupToken(eventId);
  const purgeVolunteers = usePurgeShiftVolunteers(eventId);

  const [rotateConfirmOpen, setRotateConfirmOpen] = useState(false);
  const [purgeConfirmOpen, setPurgeConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signupUrl = buildUnlistedShiftSignupUrl(config.shiftSignupToken);
  const purged = Boolean(config.volunteersPurgedAt);

  const coverageText = t.shifts.coverageSummary
    .replace('{filled}', String(summary.filledSlots))
    .replace('{total}', String(summary.totalSlots))
    .replace('{confirmed}', String(summary.confirmedSlots))
    .replace('{assigned}', String(summary.assignedSlots))
    .replace('{pending}', String(summary.pendingVerificationSlots));

  const handleToggleOpen = () => {
    setErrorMessage(null);
    updatePlan.mutate(!config.shiftSignupOpen, {
      onError: (err) => setErrorMessage(err.message),
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(signupUrl);
      toast.notifySuccess(t.shifts.linkCopied);
    } catch {
      toast.notifySuccess(signupUrl);
    }
  };

  const handleRotate = () => {
    setErrorMessage(null);
    rotateToken.mutate(undefined, {
      onSuccess: () => {
        setRotateConfirmOpen(false);
        toast.notifySuccess(t.shifts.linkRotated);
      },
      onError: (err) => setErrorMessage(err.message),
    });
  };

  const handlePurge = () => {
    setErrorMessage(null);
    purgeVolunteers.mutate(undefined, {
      onSuccess: () => {
        setPurgeConfirmOpen(false);
        toast.notifySuccess(t.shifts.volunteersPurged);
      },
      onError: (err) => setErrorMessage(err.message),
    });
  };

  return (
    <Card>
      <CardBody>
        <Stack gap={4}>
          {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

          {purged && config.volunteersPurgedAt && (
            <Alert tone="warning" title={t.shifts.purgedBannerTitle}>
              {t.shifts.purgedBannerBody.replace(
                '{date}',
                formatDateCH(config.volunteersPurgedAt.slice(0, 10)),
              )}
            </Alert>
          )}

          <Inline justify="between" align="center" wrap gap={3}>
            <Stack gap={1}>
              <Text size="sm" weight="semibold">
                {coverageText}
              </Text>
              <Text size="xs" tone="subtle">
                {t.shifts.retentionNote}
              </Text>
            </Stack>
            <Inline gap={2} wrap>
              <Button
                variant="secondary"
                size="sm"
                onClick={onPrintPdf}
                disabled={summary.shiftCount === 0}
              >
                {t.shifts.printPdfBtn}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={onExportCsv}
                disabled={summary.shiftCount === 0}
              >
                {t.shifts.exportCsvBtn}
              </Button>
              {!purged && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setPurgeConfirmOpen(true)}
                >
                  {t.shifts.purgeBtn}
                </Button>
              )}
            </Inline>
          </Inline>

          {!purged && (
            <div className={styles.shareBox}>
              <Inline justify="between" align="center" wrap gap={2}>
                <Inline gap={2} align="center" wrap>
                  <Text size="sm" weight="semibold">
                    {t.shifts.shareLinkHeading}
                  </Text>
                  <Badge tone={config.shiftSignupOpen ? 'success' : 'neutral'}>
                    {config.shiftSignupOpen
                      ? t.shifts.signupStatusOpen
                      : t.shifts.signupStatusClosed}
                  </Badge>
                </Inline>
                <Button
                  variant={config.shiftSignupOpen ? 'secondary' : 'primary'}
                  size="sm"
                  loading={updatePlan.isPending}
                  onClick={handleToggleOpen}
                >
                  {config.shiftSignupOpen
                    ? t.shifts.closeSignupBtn
                    : t.shifts.openSignupBtn}
                </Button>
              </Inline>

              <Text size="xs" tone="muted">
                {t.shifts.shareLinkHint}
              </Text>

              <Inline gap={2} align="center" wrap>
                <code className={styles.linkCode}>{signupUrl}</code>
                <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
                  {t.shifts.copyLinkBtn}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRotateConfirmOpen(true)}
                >
                  {t.shifts.rotateLinkBtn}
                </Button>
              </Inline>
            </div>
          )}
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={rotateConfirmOpen}
        title={t.shifts.rotateConfirmTitle}
        confirm={{
          label: t.shifts.rotateConfirmAction,
          variant: 'primary',
          onConfirm: handleRotate,
        }}
        cancelLabel={t.actions.cancel}
        busy={rotateToken.isPending}
        onClose={() => setRotateConfirmOpen(false)}
      >
        <Text size="sm" tone="muted">
          {t.shifts.rotateConfirmBody}
        </Text>
      </ConfirmDialog>

      <ConfirmDialog
        open={purgeConfirmOpen}
        title={t.shifts.purgeConfirmTitle}
        confirm={{
          label: t.shifts.purgeConfirmAction,
          variant: 'danger',
          onConfirm: handlePurge,
        }}
        cancelLabel={t.actions.cancel}
        busy={purgeVolunteers.isPending}
        onClose={() => setPurgeConfirmOpen(false)}
      >
        <Text size="sm" tone="muted">
          {t.shifts.purgeConfirmBody}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}

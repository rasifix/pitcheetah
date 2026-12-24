import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { Navigate, useParams } from 'react-router-dom';
import { formatChfAmount } from '@pitcheetah/shared/domain/receipt';
import type {
  ReceiptData,
  ReceiptPdfLabels,
} from '@pitcheetah/shared/domain/receipt';
import { useCurrentUser, useRegistrationReceipt } from '../api/queries';
import { downloadReceiptPdf } from '../components/domain/receiptDownload';
import { useI18n } from '../i18n/I18nContext';
import {
  Badge,
  Button,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './TrainerReceiptPage.module.css';

export function TrainerReceiptPage() {
  const { registrationId } = useParams<{ registrationId: string }>();
  const { t, ta } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const receiptQuery = useRegistrationReceipt(
    user?.emailVerified ? registrationId : undefined,
  );

  if (userLoading || receiptQuery.isLoading) return <QueryLoading />;

  if (failedRead(session)) return <QueryFailure query={session} />;
  if (!user) {
    const target = encodeURIComponent(
      `/trainer/registrations/${registrationId ?? ''}/receipt`,
    );
    return <Navigate to={`/login?redirect=${target}`} replace />;
  }

  const receipt = receiptQuery.data;
  if (failedRead(receiptQuery, [404])) return <QueryFailure query={receiptQuery} />;

  if (!receipt) {
    return (
      <Container size="md">
        <Stack gap={5}>
          <PageHeader
            backTo={`/trainer/registrations/${registrationId ?? ''}`}
            backLabel={ta.receipt.backToPortal}
            title={ta.receipt.documentTitle}
          />
          <EmptyState
            title={ta.receipt.notAvailableTitle}
            description={ta.receipt.notAvailableDesc}
          />
        </Stack>
      </Container>
    );
  }

  const data: ReceiptData = {
    receiptNumber: receipt.receiptNumber,
    issuedDate: receipt.issuedAt.slice(0, 10),
    organizerClub: receipt.organizingClub,
    organizerEmail: receipt.organizerEmail,
    eventName: receipt.eventName,
    venue: receipt.venue,
    tournamentName: receipt.tournamentName,
    sfvCategory: receipt.sfvCategory,
    tournamentDate: receipt.tournamentDate,
    teamName: receipt.teamName,
    clubName: receipt.clubName,
    trainerName: receipt.trainerName,
    trainerEmail: user.email,
    amountChf: receipt.entryFeeChf,
  };

  const r = ta.receipt;

  const pdfLabels: ReceiptPdfLabels = {
    documentTitle: r.documentTitle,
    documentSubtitle: r.documentSubtitle,
    receiptNumber: r.receiptNumber,
    issuedDate: r.issuedDate,
    organizerLabel: r.organizerLabel,
    eventLabel: r.eventLabel,
    venueLabel: r.venueLabel,
    tournamentLabel: r.tournamentLabel,
    categoryLabel: r.categoryLabel,
    categoryDisplay: t.categories[data.sfvCategory],
    dateLabel: r.dateLabel,
    teamLabel: r.teamLabel,
    clubLabel: r.clubLabel,
    coachLabel: r.coachLabel,
    paymentStatusLabel: r.paymentStatusLabel,
    paymentStatusValue: r.paymentStatusValue,
    amountPaidLabel: r.amountPaidLabel,
    confirmationText: r.confirmationText,
    footerNote: r.footerNote,
  };

  return (
    <Container size="md">
      <Stack gap={5}>
        <div data-no-print="true">
          <PageHeader
            backTo={`/trainer/registrations/${registrationId ?? ''}`}
            backLabel={r.backToPortal}
            eyebrow={data.eventName}
            title={r.documentTitle}
            subtitle={r.documentSubtitle}
            actions={
              <Inline gap={2} wrap>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => downloadReceiptPdf(data, pdfLabels)}
                >
                  {r.downloadPdfBtn}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.print()}
                >
                  {r.printBtn}
                </Button>
              </Inline>
            }
          />
        </div>

        <article className={styles.sheet} data-testid="trainer-receipt-sheet">
          <header className={styles.banner}>
            <div>
              <div className={styles.brandLogoWrap}>
                <img
                  src="/pitcheetah-dark.svg"
                  alt={t.appName}
                  className={styles.brandLogo}
                />
              </div>
              <h2 className={styles.docTitle}>{r.documentTitle}</h2>
            </div>
            <div className={styles.receiptMeta}>
              <div>{r.receiptNumber}</div>
              <div className={styles.receiptNumber}>{data.receiptNumber}</div>
              <div>
                {r.issuedDate}: {data.issuedDate}
              </div>
            </div>
          </header>

          <div className={styles.body}>
            <Text size="sm" tone="muted">
              {r.documentSubtitle}
            </Text>

            <dl className={styles.details}>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.organizerLabel}</dt>
                <dd className={styles.detailValue}>
                  {data.organizerClub} ({data.organizerEmail})
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.eventLabel}</dt>
                <dd className={styles.detailValue}>{data.eventName}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.venueLabel}</dt>
                <dd className={styles.detailValue}>{data.venue}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.tournamentLabel}</dt>
                <dd className={styles.detailValue}>{data.tournamentName}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.categoryLabel}</dt>
                <dd className={styles.detailValue}>
                  {t.categories[data.sfvCategory]}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.dateLabel}</dt>
                <dd className={styles.detailValue}>{data.tournamentDate}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.teamLabel}</dt>
                <dd className={styles.detailValue}>{data.teamName}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.clubLabel}</dt>
                <dd className={styles.detailValue}>{data.clubName}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.coachLabel}</dt>
                <dd className={styles.detailValue}>
                  {data.trainerName} ({data.trainerEmail})
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailLabel}>{r.paymentStatusLabel}</dt>
                <dd className={styles.detailValue}>
                  <Badge tone="success">{r.paymentStatusValue}</Badge>
                </dd>
              </div>
            </dl>

            <div className={styles.totalBox}>
              <span className={styles.totalLabel}>{r.amountPaidLabel}</span>
              <span className={styles.totalAmount}>
                {formatChfAmount(data.amountChf)}
              </span>
            </div>

            <Text size="sm" tone="muted">
              {r.confirmationText}
            </Text>

            <div className={styles.footerNote}>{r.footerNote}</div>
          </div>
        </article>
      </Stack>
    </Container>
  );
}

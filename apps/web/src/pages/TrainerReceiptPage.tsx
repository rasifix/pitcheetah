import { Navigate, useParams } from 'react-router-dom';
import type {
  ReceiptData,
  ReceiptPdfLabels,
} from '@pitcheetah/shared/domain/receipt';
import {
  useCurrentUser,
  useRegistrationReceipt,
  useTrainerRegistration,
} from '../api/queries';
import { downloadReceiptPdf } from '../components/domain/receiptDownload';
import { ReceiptSheet } from '../components/domain/ReceiptSheet';
import {
  failedRead,
  QueryFailure,
  QueryLoading,
} from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import {
  Button,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
} from '../components/ui';

export function TrainerReceiptPage() {
  const { registrationId } = useParams<{ registrationId: string }>();
  const { t, ta } = useI18n();
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const receiptQuery = useRegistrationReceipt(
    user?.emailVerified ? registrationId : undefined,
  );
  const regQuery = useTrainerRegistration(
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
  if (failedRead(receiptQuery, [404])) {
    return <QueryFailure query={receiptQuery} />;
  }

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
    trainerEmail: regQuery.data?.registration.trainerEmail ?? user.email,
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

        <ReceiptSheet data={data} />
      </Stack>
    </Container>
  );
}

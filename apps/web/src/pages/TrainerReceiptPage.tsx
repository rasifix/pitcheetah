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
  const { t } = useI18n();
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
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[
            {
              to: '/trainer/registrations',
              label: t.trainerWorkspace.tabRegistrations,
            },
            {
              to: `/trainer/registrations/${registrationId ?? ''}`,
              label: regQuery.data?.registration.teamName ?? t.trainerPortal.title,
            },
            { label: t.receipt.documentTitle },
          ]}
          title={t.receipt.documentTitle}
        />
        <Container size="md">
          <EmptyState
            title={t.receipt.notAvailableTitle}
            description={t.receipt.notAvailableDesc}
          />
        </Container>
      </>
    );
  }

  const data: ReceiptData = {
    receiptNumber: receipt.receiptNumber,
    issuedDate: receipt.issuedAt.slice(0, 10),
    organizerClub: receipt.organizingClub,
    organizerEmail: receipt.organizerEmail,
    eventName: receipt.eventName,
    venue: receipt.venue,
    tournamentName: '',
    sfvCategory: receipt.sfvCategory,
    tournamentDate: receipt.tournamentDate,
    teamName: receipt.teamName,
    clubName: receipt.clubName,
    trainerName: receipt.trainerName,
    trainerEmail: regQuery.data?.registration.trainerEmail ?? user.email,
    amountChf: receipt.entryFeeChf,
  };

  const pdfLabels: ReceiptPdfLabels = {
    documentTitle: t.receipt.documentTitle,
    documentSubtitle: t.receipt.documentSubtitle,
    receiptNumber: t.receipt.receiptNumber,
    issuedDate: t.receipt.issuedDate,
    organizerLabel: t.receipt.organizerLabel,
    eventLabel: t.fields.event,
    venueLabel: t.fields.venue,
    tournamentLabel: t.fields.tournament,
    categoryLabel: t.fields.sfvCategory,
    categoryDisplay: t.categories[data.sfvCategory],
    dateLabel: t.receipt.dateLabel,
    teamLabel: t.fields.team,
    clubLabel: t.fields.club,
    coachLabel: t.roles.teamResponsibleShort,
    paymentStatusLabel: t.receipt.paymentStatusLabel,
    paymentStatusValue: t.registrationStatuses.PAID,
    amountPaidLabel: t.receipt.amountPaidLabel,
    confirmationText: t.receipt.confirmationText,
    footerNote: t.receipt.footerNote,
  };

  return (
    <>
      <div data-no-print="true">
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[
            {
              to: '/trainer/registrations',
              label: t.trainerWorkspace.tabRegistrations,
            },
            {
              to: `/trainer/registrations/${registrationId ?? ''}`,
              label: data.teamName,
            },
            { label: t.receipt.documentTitle },
          ]}
          title={t.receipt.documentTitle}
          subtitle={t.receipt.documentSubtitle}
          actions={
            <Inline gap={2} wrap>
              <Button
                variant="primary"
                size="sm"
                onClick={() => downloadReceiptPdf(data, pdfLabels)}
              >
                {t.receipt.downloadPdfBtn}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
              >
                {t.actions.print}
              </Button>
            </Inline>
          }
        />
      </div>
      <Container size="md">
        <Stack gap={5}>
          <ReceiptSheet data={data} />
        </Stack>
      </Container>
    </>
  );
}

import { failedRead, QueryFailure } from '../features/query-feedback';
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import {
  RegistrationForm,
  useRegistrationWindowClock,
} from '../features/team-registration';
import { useCurrentUser, useEventSnapshot } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  EmptyState,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';

function formatDateTimeDisplay(iso?: string): string {
  if (!iso) return '';
  return iso.replace('T', ' ').slice(0, 16);
}

export function TeamRegistrationPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { t } = useI18n();

  const eventQuery = useEventSnapshot(eventId);
  const session = useCurrentUser();
  const { data: user, isLoading: userLoading } = session;
  const verified = Boolean(user?.emailVerified);
  const event = eventQuery.data;
  const registrationNow = useRegistrationWindowClock(
    event?.registrationOpensAt,
    event?.registrationClosesAt,
  );
  const openTournaments = event
    ? event.tournaments.filter((tour) => tour.registrationOpen)
    : [];

  const requested = searchParams.get('tournament');
  const preselectedId =
    openTournaments.find((tour) => tour.id === requested)?.id ??
    openTournaments[0]?.id ??
    '';
  if (eventQuery.isLoading || userLoading) {
    return (
      <Container size="md">
        <Text tone="muted">{t.trainerPortal.loadingRegistration}</Text>
      </Container>
    );
  }

  if (failedRead(session)) return <QueryFailure query={session} />;
  if (failedRead(eventQuery, [404])) return <QueryFailure query={eventQuery} />;

  if (!event) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[{ to: '/', label: t.common.allTournaments }]}
          title={t.organizer.missingEvent}
        />
        <Container size="md">
          <EmptyState title={t.organizer.missingEvent} />
        </Container>
      </>
    );
  }

  const windowOpen = isRegistrationWindowOpen({
    published: true,
    registrationOpensAt: event.registrationOpensAt,
    registrationClosesAt: event.registrationClosesAt,
  }, new Date(registrationNow));
  const registrationDeadlinePassed = Boolean(
    (event.registrationClosesAt &&
      registrationNow >= Date.parse(event.registrationClosesAt)) ||
      (!event.registrationClosesAt && event.registrationOpensAt &&
        registrationNow >= Date.parse(event.registrationOpensAt)),
  );
  const redirectTarget = encodeURIComponent(
    `${location.pathname}${location.search}`,
  );

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        breadcrumbs={[
          { to: '/', label: t.common.allTournaments },
          { to: `/events/${event.id}`, label: event.name },
          { label: t.registration.eyebrow },
        ]}
        title={event.name}
        subtitle={t.registration.subtitle}
      />
      <Container size="md">
        <Stack gap={6}>

        {!user ? (
          <Card>
            <CardBody>
              <Stack gap={4}>
                <Alert tone="info" title={t.registration.accountRequired}>
                  {t.registration.accountHint}
                </Alert>
                <Inline gap={3}>
                  <Link to={`/login?redirect=${redirectTarget}`}>
                    <Button variant="primary">
                      {t.registration.signInOrCreate}
                    </Button>
                  </Link>
                  <Link to={`/events/${event.id}`}>
                    <Button variant="secondary">{t.common.backToEvent}</Button>
                  </Link>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        ) : !verified ? (
          <Alert tone="warning" title={t.registration.verifyTitle}>
            {t.registration.verifyHint.replace('{email}', user.email)}
          </Alert>
        ) : !windowOpen ? (
          <Alert tone="warning">
            {registrationDeadlinePassed
              ? event.registrationClosesAt
                ? <>{t.registration.closedNotice}{' '}<strong>{formatDateTimeDisplay(event.registrationClosesAt)}</strong>.</>
                : t.registration.closedWithoutDeadline
              : <>{t.registration.lockedNotice}{' '}<strong>{formatDateTimeDisplay(event.registrationOpensAt)}</strong>.</>}
          </Alert>
        ) : (
          <RegistrationForm
            key={JSON.stringify([event.id, user.id])}
            event={event}
            user={user}
            openTournaments={openTournaments}
            preselectedId={preselectedId}
          />
        )}
      </Stack>
    </Container>
    </>
  );
}

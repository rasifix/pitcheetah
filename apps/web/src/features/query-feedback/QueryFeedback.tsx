import { HttpApiError } from '../../api/client';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Container, Inline, Stack, Text } from '../../components/ui';

interface ReadState {
  data?: unknown;
  error: Error | null;
  isFetching: boolean;
  refetch: () => Promise<unknown>;
}

export function failedRead(query: ReadState, handledStatuses: number[] = []) {
  if (query.data !== undefined) return false;
  return Boolean(
    query.error &&
      !(
        query.error instanceof HttpApiError &&
        handledStatuses.includes(query.error.status)
      ),
  );
}

export function QueryRefreshNotice({ query }: { query: ReadState }) {
  const { t } = useI18n();
  if (!query.error || query.data === undefined) return null;
  return (
    <Alert tone="warning">
      <Inline justify="between" align="center" wrap gap={2}>
        <span>{t.common.readFailed}</span>
        <Button
          size="sm"
          variant="secondary"
          loading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {t.actions.retry}
        </Button>
      </Inline>
    </Alert>
  );
}

export function QueryFailure({ query }: { query: ReadState }) {
  const { t } = useI18n();
  return (
    <Container size="md">
      <Stack gap={2}>
        <Alert tone="danger">{t.common.readFailed}</Alert>
        <Button loading={query.isFetching} onClick={() => void query.refetch()}>
          {t.actions.retry}
        </Button>
      </Stack>
    </Container>
  );
}

export function QueryLoading() {
  const { t } = useI18n();
  return <Container size="md"><Text tone="muted">{t.common.loadingData}</Text></Container>;
}

import { HttpApiError } from '../../api/client';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, Container, Stack, Text } from '../../components/ui';

interface ReadState {
  error: Error | null;
  isFetching: boolean;
  refetch: () => Promise<unknown>;
}

export function failedRead(query: ReadState, handledStatuses: number[] = []) {
  return query.error && !(query.error instanceof HttpApiError && handledStatuses.includes(query.error.status));
}

export function QueryFailure({ query }: { query: ReadState }) {
  const { t } = useI18n();
  return (
    <Container size="md">
      <Stack gap={2}>
        <Alert tone="danger">{t.common.readFailed}</Alert>
        <Button loading={query.isFetching} onClick={() => void query.refetch()}>
          {t.common.retry}
        </Button>
      </Stack>
    </Container>
  );
}

export function QueryLoading() {
  const { t } = useI18n();
  return <Container size="md"><Text tone="muted">{t.common.loadingData}</Text></Container>;
}

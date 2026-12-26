import { QueryFailure } from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import {
  Button,
  Card,
  CardBody,
  Container,
  EmptyState,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import { DirectoryFilters } from '../features/public-directory/DirectoryFilters';
import { DirectoryResults } from '../features/public-directory/DirectoryResults';
import { useDirectory } from '../features/public-directory/useDirectory';

export function PublicDirectoryPage() {
  const { t } = useI18n();
  const { isLoading, failedQuery, hasAnyResults, filters, results, resetFilters } =
    useDirectory();
  return (
    <>
      <PageHeader
        variant="banner"
        eyebrow={t.directory.eyebrow}
        title={t.directory.title}
        subtitle={t.directory.subtitle}
      />
      <Container size="lg">
        <Stack gap={6}>
          <DirectoryFilters {...filters} />
          {isLoading ? (
            <Card>
              <CardBody>
                <Text tone="muted">{t.directory.loading}</Text>
              </CardBody>
            </Card>
          ) : failedQuery ? (
            <QueryFailure query={failedQuery} />
          ) : !hasAnyResults ? (
            <EmptyState
              title={t.directory.emptyTitle}
              description={t.directory.emptyDescription}
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  {t.directory.clearFilters}
                </Button>
              }
            />
          ) : (
            <DirectoryResults {...results} />
          )}
        </Stack>
      </Container>
    </>
  );
}

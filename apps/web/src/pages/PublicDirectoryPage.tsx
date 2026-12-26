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
import styles from './PublicDirectoryPage.module.css';

export function PublicDirectoryPage() {
  const { t, s2 } = useI18n();
  const { isLoading, failedQuery, hasAnyResults, filters, results, resetFilters } =
    useDirectory();
  return (
    <>
      <div className={styles.directoryBanner}>
        <Container size="lg">
          <PageHeader
            eyebrow={t.directory.eyebrow}
            title={t.directory.title}
            subtitle={t.directory.subtitle}
          />
        </Container>
      </div>
      <Container size="lg">
        <Stack gap={6}>
          <DirectoryFilters {...filters} />
          {isLoading ? (
            <Card>
              <CardBody>
                <Text tone="muted">{s2.loadingDirectory}</Text>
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

import { useOAuthGrants, useRevokeOAuthGrant } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../components/ui';

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function OAuthGrantsCard() {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const grantsQuery = useOAuthGrants();
  const revokeMutation = useRevokeOAuthGrant();

  const handleRevoke = (grantId: string) => {
    revokeMutation.mutate(grantId, {
      onSuccess: () => {
        notifySuccess(t.oauth.revokedToast);
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="base" weight="bold">
            {t.oauth.grantsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.oauth.grantsSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        {grantsQuery.isLoading ? (
          <Text size="sm" tone="muted">
            {t.directory.loading}
          </Text>
        ) : grantsQuery.isError ? (
          <Alert tone="danger">{t.oauth.invalidRequest}</Alert>
        ) : !grantsQuery.data || grantsQuery.data.length === 0 ? (
          <Text size="sm" tone="muted">
            {t.oauth.grantsEmpty}
          </Text>
        ) : (
          <Stack gap={3}>
            {grantsQuery.data.map((grant) => (
              <Inline
                key={grant.id}
                justify="between"
                align="center"
                wrap
                gap={3}
              >
                <Stack gap={1}>
                  <Text size="base" weight="bold">
                    {grant.clientName}
                  </Text>
                  <Inline gap={1} wrap>
                    {grant.scopes.map((scope) => (
                      <Badge key={scope} tone="neutral">
                        {t.oauth.scopes[scope].label}
                      </Badge>
                    ))}
                  </Inline>
                  <Text size="xs" tone="muted">
                    {t.oauth.connectedSince}: {formatShortDate(grant.createdAt)}
                    {grant.lastUsedAt
                      ? ` · ${t.oauth.lastUsed}: ${formatShortDate(grant.lastUsedAt)}`
                      : ''}
                  </Text>
                </Stack>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={revokeMutation.isPending}
                  onClick={() => handleRevoke(grant.id)}
                >
                  {t.oauth.revokeBtn}
                </Button>
              </Inline>
            ))}
          </Stack>
        )}
      </CardBody>
    </Card>
  );
}

import { useState } from 'react';
import type { OAuthScope } from '@pitcheetah/shared';
import type { OAuthAuthorizeRequestParams } from '../../api/client';
import {
  useOAuthAuthorizationPreview,
  useSubmitOAuthAuthorization,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Inline,
  Stack,
  Text,
} from '../../components/ui';

export interface OAuthAuthorizeFlowProps {
  request: OAuthAuthorizeRequestParams;
}

export function OAuthAuthorizeFlow({ request }: OAuthAuthorizeFlowProps) {
  const { t } = useI18n();
  const previewQuery = useOAuthAuthorizationPreview(request);
  const submitMutation = useSubmitOAuthAuthorization();
  const [scopeOverrides, setScopeOverrides] = useState<
    Partial<Record<OAuthScope, boolean>>
  >({});

  if (previewQuery.isLoading) {
    return (
      <Card>
        <CardBody>
          <Text tone="muted">{t.directory.loading}</Text>
        </CardBody>
      </Card>
    );
  }

  if (previewQuery.isError || !previewQuery.data) {
    return (
      <Alert tone="danger">
        {previewQuery.error instanceof Error
          ? previewQuery.error.message
          : t.oauth.invalidRequest}
      </Alert>
    );
  }

  const preview = previewQuery.data;
  const selectedScopes: OAuthScope[] = preview.requestedScopes
    .filter((item) => item.eligible && (scopeOverrides[item.scope] ?? true))
    .map((item) => item.scope);

  const handleDecision = (decision: 'APPROVE' | 'DENY') => {
    submitMutation.mutate(
      {
        ...request,
        decision,
        ...(decision === 'APPROVE' ? { approvedScopes: selectedScopes } : {}),
      },
      {
        onSuccess: (res) => {
          window.location.assign(res.redirectUrl);
        },
      },
    );
  };

  const toggleScope = (scope: OAuthScope, checked: boolean) => {
    setScopeOverrides((prev) => ({ ...prev, [scope]: checked }));
  };

  const heading = t.oauth.clientRequestHeading.replace(
    '{clientName}',
    preview.clientName,
  );

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="lg" weight="bold">
          {heading}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Text size="sm" tone="muted">
            {t.oauth.signedInAs}: <strong>{preview.user.name}</strong> (
            {preview.user.email})
          </Text>

          <Alert tone="info">{t.oauth.privacyNotice}</Alert>

          {!preview.user.emailVerified && (
            <Alert tone="warning">{t.oauth.verifyEmailRequired}</Alert>
          )}

          <Stack gap={3}>
            <Text size="sm" weight="bold">
              {t.oauth.selectScopesLabel}
            </Text>
            {preview.requestedScopes.map((item) => {
              const copy = t.oauth.scopes[item.scope];
              const checked =
                item.eligible && (scopeOverrides[item.scope] ?? true);
              return (
                <Checkbox
                  key={item.scope}
                  label={copy.label}
                  description={
                    item.eligible
                      ? copy.description
                      : item.ineligibleReason ?? copy.description
                  }
                  checked={checked}
                  disabled={!item.eligible || submitMutation.isPending}
                  onChange={(e) => toggleScope(item.scope, e.target.checked)}
                />
              );
            })}
          </Stack>

          {submitMutation.isError && (
            <Alert tone="danger">
              {submitMutation.error instanceof Error
                ? submitMutation.error.message
                : t.oauth.invalidRequest}
            </Alert>
          )}

          {preview.user.emailVerified && selectedScopes.length === 0 && (
            <Alert tone="warning">{t.oauth.selectAtLeastOneScope}</Alert>
          )}
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="end" gap={3} wrap>
          <Button
            variant="secondary"
            disabled={submitMutation.isPending}
            onClick={() => handleDecision('DENY')}
          >
            {t.oauth.denyBtn}
          </Button>
          <Button
            variant="primary"
            disabled={
              !preview.user.emailVerified ||
              selectedScopes.length === 0 ||
              submitMutation.isPending
            }
            onClick={() => handleDecision('APPROVE')}
          >
            {submitMutation.isPending ? t.oauth.redirecting : t.oauth.approveBtn}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}

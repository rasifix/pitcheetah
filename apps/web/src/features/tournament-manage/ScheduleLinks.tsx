import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useI18n } from '../../i18n/I18nContext';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { OrganizerTournamentDto } from '../../api/types';

export function ScheduleLinks({
  tournament,
}: {
  tournament: Pick<OrganizerTournamentDto, 'id'>;
}) {
  const { t } = useI18n();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const publicUrl = `${window.location.origin}/tournaments/${tournament.id}`;
  const tvUrl = `${window.location.origin}/tournaments/${tournament.id}/tv`;

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <Card tone="highlight">
      <CardHeader>
        <Text as="h3" size="base" weight="bold">
          {t.organizer.shareLinksHeading}
        </Text>
      </CardHeader>
      <CardBody>
        <Inline justify="between" wrap gap={6} align="start">
          <Stack gap={3}>
            <Stack gap={1}>
              <Text size="xs" weight="bold" tone="muted">
                {t.organizer.publicLinkLabel}
              </Text>
              <Inline gap={2} wrap>
                <Text as="span" size="sm" tabular>
                  {publicUrl}
                </Text>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyText('pub', publicUrl)}
                >
                  {copiedKey === 'pub'
                    ? t.actions.copied
                    : t.actions.copy}
                </Button>
              </Inline>
            </Stack>

            <Stack gap={1}>
              <Text size="xs" weight="bold" tone="muted">
                {t.organizer.tvLinkLabel}
              </Text>
              <Inline gap={2} wrap>
                <Text as="span" size="sm" tabular>
                  {tvUrl}
                </Text>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyText('tv', tvUrl)}
                >
                  {copiedKey === 'tv'
                    ? t.actions.copied
                    : t.actions.copy}
                </Button>
              </Inline>
            </Stack>
          </Stack>

          <Stack gap={2} align="center">
            <QRCodeSVG value={publicUrl} size={132} level="M" />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
            >
              {t.organizer.printQr}
            </Button>
          </Stack>
        </Inline>
      </CardBody>
    </Card>
  );
}

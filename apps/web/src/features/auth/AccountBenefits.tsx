import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Inline,
  Stack,
  Text,
} from '../../components/ui';

export function AccountBenefits() {
  const { t } = useI18n();

  const trainerItems = [
    { title: t.auth.trainerBenefit1Title, desc: t.auth.trainerBenefit1Desc },
    { title: t.auth.trainerBenefit2Title, desc: t.auth.trainerBenefit2Desc },
    { title: t.auth.trainerBenefit3Title, desc: t.auth.trainerBenefit3Desc },
  ];

  const organizerItems = [
    { title: t.auth.organizerBenefit1Title, desc: t.auth.organizerBenefit1Desc },
    { title: t.auth.organizerBenefit2Title, desc: t.auth.organizerBenefit2Desc },
    { title: t.auth.organizerBenefit3Title, desc: t.auth.organizerBenefit3Desc },
  ];

  return (
    <section
      aria-label={t.auth.benefitsSectionTitle}
      data-testid="account-benefits"
    >
      <Stack gap={4}>
        <Text as="h2" size="lg" weight="bold">
          {t.auth.benefitsSectionTitle}
        </Text>

        <Grid columns={2} gap={5}>
          <Card>
            <CardHeader>
              <Inline justify="between" align="center" wrap gap={2}>
                <Text as="h3" size="base" weight="bold">
                  {t.auth.trainerBenefitsTitle}
                </Text>
                <Badge tone="primary">{t.roles.trainer}</Badge>
              </Inline>
            </CardHeader>
            <CardBody>
              <Stack gap={4}>
                {trainerItems.map((item, idx) => (
                  <Stack key={item.title} gap={1}>
                    <Text size="sm" weight="bold">
                      {idx + 1}. {item.title}
                    </Text>
                    <Text size="xs" tone="muted">
                      {item.desc}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <Inline justify="between" align="center" wrap gap={2}>
                <Text as="h3" size="base" weight="bold">
                  {t.auth.organizerBenefitsTitle}
                </Text>
                <Badge tone="field">{t.roles.organizer}</Badge>
              </Inline>
            </CardHeader>
            <CardBody>
              <Stack gap={4}>
                {organizerItems.map((item, idx) => (
                  <Stack key={item.title} gap={1}>
                    <Text size="sm" weight="bold">
                      {idx + 1}. {item.title}
                    </Text>
                    <Text size="xs" tone="muted">
                      {item.desc}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </CardBody>
          </Card>
        </Grid>
      </Stack>
    </section>
  );
}

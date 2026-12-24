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
  const { t, ta } = useI18n();
  const a = t.auth;

  const trainerItems = [
    { title: ta.benefit1Title, desc: ta.benefit1Desc },
    { title: ta.benefit2Title, desc: ta.benefit2Desc },
    { title: ta.benefit3Title, desc: ta.benefit3Desc },
  ];

  const organizerItems = [
    { title: a.organizerBenefit1Title, desc: a.organizerBenefit1Desc },
    { title: a.organizerBenefit2Title, desc: a.organizerBenefit2Desc },
    { title: a.organizerBenefit3Title, desc: a.organizerBenefit3Desc },
  ];

  return (
    <section
      aria-label={a.benefitsSectionTitle}
      data-testid="account-benefits"
    >
      <Stack gap={4}>
        <Text as="h2" size="lg" weight="bold">
          {a.benefitsSectionTitle}
        </Text>

        <Grid columns={2} gap={5}>
          <Card>
            <CardHeader>
              <Inline justify="between" align="center" wrap gap={2}>
                <Text as="h3" size="base" weight="bold">
                  {a.trainerBenefitsTitle}
                </Text>
                <Badge tone="primary">{a.trainerBenefitsBadge}</Badge>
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
                  {a.organizerBenefitsTitle}
                </Text>
                <Badge tone="field">{a.organizerBenefitsBadge}</Badge>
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

import { useI18n } from '../../../i18n/I18nContext';
import { Text } from '../../../components/ui';
import type { EventLifecyclePhase, OverviewKpis } from './overviewDashboardModel';
import styles from './OverviewDashboard.module.css';

export interface OverviewKpiStripProps {
  phase: EventLifecyclePhase;
  kpis: OverviewKpis;
}

export function OverviewKpiStrip({ phase, kpis }: OverviewKpiStripProps) {
  const { t } = useI18n();
  const kd = t.dashboard.kpis;

  const capacitySubParts: string[] = [];
  if (kpis.pendingCount > 0) {
    capacitySubParts.push(
      kd.capacitySubPending.replace('{pending}', String(kpis.pendingCount)),
    );
  }
  if (kpis.waitlistedCount > 0) {
    capacitySubParts.push(
      kd.capacitySubWaitlist.replace('{waitlist}', String(kpis.waitlistedCount)),
    );
  }

  let paymentValue = kd.paymentsNoFees;
  let paymentSub = '';
  if (kpis.hasEntryFees) {
    if (kpis.unpaidCount === 0) {
      paymentValue = kd.paymentsAllPaid;
    } else {
      paymentValue = `CHF ${kpis.unpaidAmountChf}.–`;
      paymentSub = kd.paymentsOpenCount.replace('{count}', String(kpis.unpaidCount));
    }
  }

  let rosterValue = kd.rostersNotRequired;
  let rosterSub = '';
  if (kpis.hasRequiredRosters) {
    if (kpis.rostersPurged) {
      rosterValue = kd.rostersPurged;
    } else {
      rosterValue = `${kpis.submittedRosters} / ${kpis.requiredRosters}`;
      if (kpis.rosterIssueTeams > 0) {
        rosterSub = kd.rostersIssuesSub.replace(
          '{count}',
          String(kpis.rosterIssueTeams),
        );
      }
    }
  }

  let milestoneValue = t.dashboard.phases[phase];
  let milestoneSub = '';
  if (phase === 'DRAFT') {
    milestoneSub = kd.milestoneDraftPlanned
      .replace('{scheduled}', String(kpis.scheduledCount))
      .replace('{total}', String(kpis.activeTournamentsCount));
  } else if (phase === 'REGISTRATION_OPEN') {
    milestoneValue =
      kpis.daysUntilDeadline !== null && kpis.daysUntilDeadline > 0
        ? kd.milestoneDeadlineDays.replace(
            '{days}',
            String(kpis.daysUntilDeadline),
          )
        : kd.milestoneDeadlineToday;
    milestoneSub = kd.milestoneSchedules
      .replace('{published}', String(kpis.publishedSchedulesCount))
      .replace('{total}', String(kpis.activeTournamentsCount));
  } else if (phase === 'PRE_MATCHDAY') {
    milestoneValue = kd.milestoneSchedules
      .replace('{published}', String(kpis.publishedSchedulesCount))
      .replace('{total}', String(kpis.activeTournamentsCount));
    milestoneSub = t.dashboard.phases.PRE_MATCHDAY;
  } else if (phase === 'MATCHDAY') {
    milestoneValue = kd.milestoneLive.replace(
      '{count}',
      String(kpis.liveTournamentsCount),
    );
  } else if (phase === 'CANCELLED') {
    milestoneSub = kd.milestoneCancelled;
  } else {
    milestoneSub = kd.milestoneFinished;
  }

  return (
    <div className={styles.kpiGrid} data-testid="overview-kpi-strip">
      <div className={styles.kpiCard}>
        <Text size="xs" tone="muted">
          {kd.capacityLabel}
        </Text>
        <span className={styles.kpiValue}>
          {kpis.confirmedTeams} / {kpis.totalMaxTeams}
        </span>
        {capacitySubParts.length > 0 && (
          <Text size="xs" tone="subtle" tabular>
            {capacitySubParts.join(' · ')}
          </Text>
        )}
      </div>

      <div className={styles.kpiCard}>
        <Text size="xs" tone="muted">
          {kd.paymentsLabel}
        </Text>
        <span className={styles.kpiValue}>{paymentValue}</span>
        {paymentSub && (
          <Text size="xs" tone="subtle" tabular>
            {paymentSub}
          </Text>
        )}
      </div>

      <div className={styles.kpiCard}>
        <Text size="xs" tone="muted">
          {kd.rostersLabel}
        </Text>
        <span className={styles.kpiValue}>{rosterValue}</span>
        {rosterSub && (
          <Text size="xs" tone="subtle" tabular>
            {rosterSub}
          </Text>
        )}
      </div>

      <div className={styles.kpiCard}>
        <Text size="xs" tone="muted">
          {kd.milestoneLabel}
        </Text>
        <span className={styles.kpiValue}>{milestoneValue}</span>
        {milestoneSub && (
          <Text size="xs" tone="subtle">
            {milestoneSub}
          </Text>
        )}
      </div>
    </div>
  );
}

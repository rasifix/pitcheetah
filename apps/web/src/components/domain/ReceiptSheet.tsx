import { formatChfAmount } from '@pitcheetah/shared/domain/receipt';
import type { ReceiptData } from '@pitcheetah/shared/domain/receipt';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Text } from '../ui';
import styles from './ReceiptSheet.module.css';

export function ReceiptSheet({ data }: { data: ReceiptData }) {
  const { t, ta } = useI18n();
  const r = ta.receipt;

  return (
    <article className={styles.sheet} data-testid="trainer-receipt-sheet">
      <header className={styles.banner}>
        <div>
          <div className={styles.brandLogoWrap}>
            <img
              src="/pitcheetah-dark.svg"
              alt={t.appName}
              className={styles.brandLogo}
            />
          </div>
          <h2 className={styles.docTitle}>{r.documentTitle}</h2>
        </div>
        <div className={styles.receiptMeta}>
          <div>{r.receiptNumber}</div>
          <div className={styles.receiptNumber}>{data.receiptNumber}</div>
          <div>
            {r.issuedDate}: {data.issuedDate}
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <Text size="sm" tone="muted">
          {r.documentSubtitle}
        </Text>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.organizerLabel}</dt>
            <dd className={styles.detailValue}>
              {data.organizerClub} ({data.organizerEmail})
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.eventLabel}</dt>
            <dd className={styles.detailValue}>{data.eventName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.venueLabel}</dt>
            <dd className={styles.detailValue}>{data.venue}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.tournamentLabel}</dt>
            <dd className={styles.detailValue}>{data.tournamentName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.categoryLabel}</dt>
            <dd className={styles.detailValue}>
              {t.categories[data.sfvCategory]}
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.dateLabel}</dt>
            <dd className={styles.detailValue}>{data.tournamentDate}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.teamLabel}</dt>
            <dd className={styles.detailValue}>{data.teamName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.clubLabel}</dt>
            <dd className={styles.detailValue}>{data.clubName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.coachLabel}</dt>
            <dd className={styles.detailValue}>
              {data.trainerName} ({data.trainerEmail})
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{r.paymentStatusLabel}</dt>
            <dd className={styles.detailValue}>
              <Badge tone="success">{r.paymentStatusValue}</Badge>
            </dd>
          </div>
        </dl>

        <div className={styles.totalBox}>
          <span className={styles.totalLabel}>{r.amountPaidLabel}</span>
          <span className={styles.totalAmount}>
            {formatChfAmount(data.amountChf)}
          </span>
        </div>

        <Text size="sm" tone="muted">
          {r.confirmationText}
        </Text>

        <div className={styles.footerNote}>{r.footerNote}</div>
      </div>
    </article>
  );
}

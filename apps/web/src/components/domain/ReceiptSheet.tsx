import { formatChfAmount } from '@pitcheetah/shared/domain/receipt';
import type { ReceiptData } from '@pitcheetah/shared/domain/receipt';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Text } from '../ui';
import styles from './ReceiptSheet.module.css';

export function ReceiptSheet({ data }: { data: ReceiptData }) {
  const { t } = useI18n();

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
          <h2 className={styles.docTitle}>{t.receipt.documentTitle}</h2>
        </div>
        <div className={styles.receiptMeta}>
          <div>{t.receipt.receiptNumber}</div>
          <div className={styles.receiptNumber}>{data.receiptNumber}</div>
          <div>
            {t.receipt.issuedDate}: {data.issuedDate}
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <Text size="sm" tone="muted">
          {t.receipt.documentSubtitle}
        </Text>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.receipt.organizerLabel}</dt>
            <dd className={styles.detailValue}>
              {data.organizerClub} ({data.organizerEmail})
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.event}</dt>
            <dd className={styles.detailValue}>{data.eventName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.venue}</dt>
            <dd className={styles.detailValue}>{data.venue}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.tournament}</dt>
            <dd className={styles.detailValue}>{data.tournamentName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.sfvCategory}</dt>
            <dd className={styles.detailValue}>
              {t.categories[data.sfvCategory]}
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.receipt.dateLabel}</dt>
            <dd className={styles.detailValue}>{data.tournamentDate}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.team}</dt>
            <dd className={styles.detailValue}>{data.teamName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.fields.club}</dt>
            <dd className={styles.detailValue}>{data.clubName}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.roles.teamResponsibleShort}</dt>
            <dd className={styles.detailValue}>
              {data.trainerName} ({data.trainerEmail})
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>{t.receipt.paymentStatusLabel}</dt>
            <dd className={styles.detailValue}>
              <Badge tone="success">{t.registrationStatuses.PAID}</Badge>
            </dd>
          </div>
        </dl>

        <div className={styles.totalBox}>
          <span className={styles.totalLabel}>{t.receipt.amountPaidLabel}</span>
          <span className={styles.totalAmount}>
            {formatChfAmount(data.amountChf)}
          </span>
        </div>

        <Text size="sm" tone="muted">
          {t.receipt.confirmationText}
        </Text>

        <div className={styles.footerNote}>{t.receipt.footerNote}</div>
      </div>
    </article>
  );
}

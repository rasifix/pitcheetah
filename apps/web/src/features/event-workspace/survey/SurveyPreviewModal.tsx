import type { SurveyConfig } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useI18n } from '../../../i18n/I18nContext';
import { Modal, Text } from '../../../components/ui';
import { SurveyQuestionnaireForm } from '../../survey';
import styles from './SurveyTab.module.css';

export interface SurveyPreviewModalProps {
  open: boolean;
  event: OrganizerEventDetailDto;
  config: SurveyConfig;
  onClose: () => void;
}

export function SurveyPreviewModal({
  open,
  event,
  config,
  onClose,
}: SurveyPreviewModalProps) {
  const { t } = useI18n();

  return (
    <Modal
      open={open}
      title={t.survey.workspace.previewTitle}
      closeLabel={t.actions.close}
      onClose={onClose}
    >
      <div className={styles.phoneStage} data-testid="survey-mobile-preview">
        <div className={styles.phoneFrame}>
          <div className={styles.phoneStatusBar} aria-hidden="true">
            <span className={styles.phoneTime}>09:41</span>
            <span className={styles.phoneNotch} />
            <span className={styles.phoneStatusMeta}>5G</span>
          </div>

          <div className={styles.phoneScreen}>
            <div className={styles.phoneAddressBar} aria-hidden="true">
              <span className={styles.phoneBrand}>{t.appName}</span>
              <span className={styles.phoneUrl}>pitcheetah.ch/survey</span>
            </div>

            <div className={styles.phoneViewport}>
              <div className={styles.phoneHeroBanner}>
                <Text size="xs" weight="semibold" tone="muted">
                  {t.survey.respondent.eyebrow}
                </Text>
                <Text as="h3" size="lg" weight="bold">
                  {event.name}
                </Text>
                <Text size="xs" tone="muted">
                  {`${event.clubName} · ${event.venue}`}
                </Text>
              </div>

              <div className={styles.phoneFormBody}>
                <SurveyQuestionnaireForm
                  model={{
                    event: {
                      name: event.name,
                      clubName: event.clubName,
                      venue: event.venue,
                      startDate: event.startDate,
                      endDate: event.endDate,
                    },
                    config,
                    eligibleTournaments: event.tournaments
                      .slice(0, 2)
                      .map((tour) => ({
                        id: tour.id,
                        customName: tour.customName,
                        sfvCategory: tour.sfvCategory,
                        strengthLevels: tour.strengthLevels,
                        date: tour.date,
                      })),
                    previewMode: true,
                  }}
                  onSubmit={() => undefined}
                  submitting={false}
                  error={null}
                />
              </div>
            </div>

            <div className={styles.phoneHomeBarWrap} aria-hidden="true">
              <span className={styles.phoneHomeBar} />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

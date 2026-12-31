import {
  formatSurveyCsvFilename,
  formatSurveyPdfFilename,
  generateSurveyDebriefCsv,
  generateSurveyDebriefPdfBytes,
} from '@pitcheetah/shared/domain/surveyExport';
import type {
  OrganizerEventSurveyView,
  SurveyExportInput,
} from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import type { Dictionary } from '../../../i18n';

function formatDateCh(iso: string): string {
  const parts = iso.slice(0, 10).split('-');
  return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
}

export function buildSurveyExportInput(
  event: OrganizerEventDetailDto,
  survey: OrganizerEventSurveyView,
  t: Dictionary,
): SurveyExportInput | null {
  if (!survey.summary) return null;
  const tournamentLabels: Record<string, string> = {};
  for (const tour of event.tournaments) {
    tournamentLabels[tour.id] = formatTournamentLabel(tour, t);
  }
  const dateRange =
    event.startDate === event.endDate
      ? formatDateCh(event.startDate)
      : `${formatDateCh(event.startDate)} – ${formatDateCh(event.endDate)}`;

  const ex = t.survey.workspace.exportLabels;
  return {
    eventName: event.name,
    clubName: event.clubName,
    dateRange,
    statusLabel: t.survey.statusLabels[survey.status],
    invitedCount: survey.invitedCount,
    submittedCount: survey.submittedCount,
    config: survey.config,
    summary: survey.summary,
    tournamentLabels,
    labels: {
      documentTitle: ex.documentTitle,
      documentSubtitle: ex.documentSubtitle,
      eventLabel: ex.eventLabel,
      clubLabel: ex.clubLabel,
      datesLabel: ex.datesLabel,
      statusLabel: ex.statusLabel,
      responseRateLabel: ex.responseRateLabel,
      overallSectionTitle: ex.overallSectionTitle,
      byTournamentSectionTitle: ex.byTournamentSectionTitle,
      commentsSectionTitle: ex.commentsSectionTitle,
      customQuestionsSectionTitle: ex.customQuestionsSectionTitle,
      followUpSectionTitle: ex.followUpSectionTitle,
      tournamentsColumn: ex.tournamentsColumn,
      overallSatisfaction: t.survey.questions.overallSatisfaction,
      communicationAndRegistration: t.survey.questions.communicationAndRegistration,
      scheduleAndWaitingTimes: t.survey.questions.scheduleAndWaitingTimes,
      playingFormatAndFields: t.survey.questions.playingFormatAndFields,
      refereeingAndFairPlay: t.survey.questions.refereeingAndFairPlay,
      cateringAndHospitality: t.survey.questions.cateringAndHospitality,
      returnNextYear: t.survey.questions.returnNextYear,
      whatWentWell: t.survey.questions.whatWentWell,
      whatCanImprove: t.survey.questions.whatCanImprove,
      followUpName: ex.followUpName,
      followUpEmail: ex.followUpEmail,
      returnYes: t.survey.returnIntent.YES,
      returnMaybe: t.survey.returnIntent.MAYBE,
      returnNo: t.survey.returnIntent.NO,
      noResponsesLabel: ex.noResponsesLabel,
      responsesUnit: ex.responsesUnit,
      footerNote: ex.footerNote,
    },
  };
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSurveyCsv(input: SurveyExportInput): void {
  const csv = generateSurveyDebriefCsv(input);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, formatSurveyCsvFilename(input.eventName));
}

export function downloadSurveyPdf(input: SurveyExportInput): void {
  const bytes = generateSurveyDebriefPdfBytes(input);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/pdf',
  });
  triggerDownload(blob, formatSurveyPdfFilename(input.eventName));
}

export const surveyDe = {
  survey: {
    genericError: 'Aktion konnte nicht ausgeführt werden. Bitte versuche es erneut.',
    statusLabels: {
      DRAFT: 'Entwurf',
      OPEN: 'Offen',
      CLOSED: 'Geschlossen',
    },
    questions: {
      overallSatisfaction: 'Gesamtzufriedenheit',
      overallSatisfactionHint: 'Pflichtfrage — immer aktiviert',
      communicationAndRegistration: 'Kommunikation & Anmeldung',
      scheduleAndWaitingTimes: 'Spielplan & Wartezeiten',
      playingFormatAndFields: 'Spielformat & Felder',
      refereeingAndFairPlay: 'Schiedsrichter & Fair Play',
      cateringAndHospitality: 'Festwirtschaft & Verpflegung',
      returnNextYear: 'Würdest du nächstes Jahr wieder teilnehmen?',
      whatWentWell: 'Was lief besonders gut?',
      whatCanImprove: 'Was können wir nächstes Jahr verbessern?',
    },
    returnIntent: {
      YES: 'Ja',
      MAYBE: 'Vielleicht',
      NO: 'Nein',
    },
    customTypes: {
      RATING_1_5: '1–5 Sterne',
      TEXT: 'Freitext',
    },
    stars: {
      groupAria: '{label} bewerten (1 bis 5 Sterne)',
      starAria: '{count} von 5 Sternen',
      clearBtn: 'Zurücksetzen',
      requiredBadge: 'Pflicht',
      optionalBadge: 'Optional',
    },
    respondent: {
      eyebrow: 'Anonyme Turnier-Umfrage',
      title: 'Kurz-Feedback (~30 Sek.)',
      privacyNotice:
        'Dein Feedback wird vollständig anonym übermittelt — dein persönlicher Link stellt lediglich sicher, dass pro Trainer:in nur eine Antwort gezählt wird.',
      loadingText: 'Umfrage wird geladen…',
      missingTokenTitle: 'Kein gültiger Umfrage-Link',
      missingTokenDesc:
        'Bitte öffne den persönlichen Link aus deiner Einladungs-E-Mail.',
      invalidTokenTitle: 'Umfrage-Link ungültig oder gelöscht',
      invalidTokenDesc:
        'Dieser Link existiert nicht mehr oder die Umfragedaten wurden bereits gelöscht.',
      alreadySubmittedTitle: 'Feedback bereits übermittelt — vielen Dank!',
      alreadySubmittedDesc:
        'Dein Einmal-Link wurde bereits eingelöst. Vielen Dank für deine Rückmeldung!',
      closedTitle: 'Diese Umfrage ist bereits geschlossen.',
      closedDesc:
        'Die 14-tägige Feedback-Frist ist abgelaufen oder das OK hat die Umfrage geschlossen.',
      thankYouTitle: 'Vielen Dank für dein Feedback!',
      thankYouDesc:
        'Deine Rückmeldung wurde anonym gespeichert und hilft dem OK bei der nächsten Ausgabe.',
      tournamentsSectionTitle: 'Für welche Turniere gibst du Feedback?',
      tournamentsSectionHint:
        'Du warst bei mehreren Turnieren als Trainer:in im Einsatz. Wähle mindestens ein Turnier aus.',
      tournamentsError: 'Bitte wähle mindestens ein Turnier aus.',
      overallRequiredError: 'Bitte wähle eine Gesamtzufriedenheit (1–5 Sterne).',
      commentPlaceholder: 'Optionaler Hinweis für das OK…',
      followUpToggle: 'Optional: Name / E-Mail für Rückfragen hinterlassen',
      followUpHint:
        'Bleibt standardmässig leer. Nur ausfüllen, wenn das OK dich direkt kontaktieren darf.',
      followUpNameLabel: 'Name (optional)',
      followUpEmailLabel: 'E-Mail (optional)',
      submitBtn: 'Anonymes Feedback absenden',
      submittingBtn: 'Wird übermittelt…',
      previewBanner: 'Vorschau — Eingaben werden hier nicht gespeichert.',
      openUntilLabel: 'Offen bis {date}',
    },
    workspace: {
      title: 'Umfrage (Trainer:innen)',
      subtitle:
        'Einmalige, anonyme Nachbefragung für alle verifizierten Trainer:innen nach Abschluss aller Turniere.',
      loading: 'Umfrage wird geladen…',
      draftEditorTitle: 'Fragebogen konfigurieren',
      draftEditorHint:
        'Aktiviere oder deaktiviere Standardfragen und füge bis zu 3 eigene Fragen hinzu. Nach dem Versand ist der Fragebogen fixiert.',
      defaultQuestionsHeading: 'Standardfragen',
      customQuestionsHeading: 'Eigene Fragen (max. 3)',
      questionDisabledBadge: 'Deaktiviert',
      noCustomQuestionsHint: 'Keine eigenen Fragen konfiguriert.',
      customPromptPlaceholder: 'z. B. Wie war die Parkplatzsituation?',
      customTypeLabel: 'Fragetyp',
      addCustomQuestionBtn: '+ Eigene Frage hinzufügen',
      removeCustomQuestionBtn: 'Entfernen',
      saveDraftBtn: 'Entwurf speichern',
      savingDraftBtn: 'Wird gespeichert…',
      draftSavedToast: 'Umfrage-Entwurf gespeichert.',
      previewBtn: 'Mobile-Vorschau',
      hidePreviewBtn: 'Vorschau ausblenden',
      previewTitle: 'Vorschau für Trainer:innen',
      sendCardTitle: 'Einmaliger Versand an Trainer:innen',
      sendOneShotHint:
        'Streng einmaliger Versand ohne Erinnerungsfunktion. Jede verifizierte Trainer-E-Mail-Adresse erhält genau 1 personalisierten Einmal-Link (14 Tage gültig).',
      tournamentsProgress:
        '{finished} von {total} aktiven Turnieren beendet',
      eligibleCoachesLabel:
        '{count} verifizierte Trainer:innen empfangsberechtigt (Bestätigt/Bezahlt, dedupliziert)',
      unverifiedCoachesNote:
        '{count} weitere Trainer-E-Mail(s) sind noch nicht verifiziert und werden ausgeschlossen.',
      blockedNotFinished:
        'Der Versand wird freigeschaltet, sobald alle aktiven Turniere beendet sind.',
      blockedNoCoaches:
        'Es gibt keine verifizierten Trainer:innen mit bestätigten oder bezahlten Teams.',
      sendBtn: 'Umfrage jetzt versenden ({count})',
      sendConfirmTitle: 'Umfrage einmalig versenden?',
      sendConfirmMessage:
        'Es werden {count} personalisierte E-Mails mit Einmal-Links versendet. Danach können Fragen nicht mehr geändert und keine Erinnerungen nachgesendet werden. Die Umfrage schliesst automatisch nach 14 Tagen.',
      sendConfirmBtn: 'Jetzt einmalig versenden',
      sentSuccessToast: 'Umfrage an {count} Trainer:innen versendet.',
      sentPartialToast:
        'An {count} Trainer:innen versendet ({failed} Zustellung(en) fehlgeschlagen).',
      sentMetaLabel: 'Versendet am {sent} · Schliesst am {closes}',
      closedMetaLabel: 'Geschlossen am {closed}',
      closeEarlyBtn: 'Umfrage vorzeitig schliessen',
      closeConfirmTitle: 'Umfrage vorzeitig schliessen?',
      closeConfirmMessage:
        'Danach können keine weiteren Antworten mehr eingereicht werden. Die bisherige Auswertung bleibt verfügbar.',
      closeConfirmBtn: 'Jetzt schliessen',
      closedToast: 'Umfrage geschlossen.',
      exportPdfBtn: 'PDF-Bericht',
      exportCsvBtn: 'CSV-Export',
      purgeBtn: 'Antworten endgültig löschen',
      purgeConfirmTitle: 'Alle Umfragedaten dauerhaft löschen?',
      purgeConfirmMessage:
        'Alle Einladungen und Antworten werden sofort und unwiderruflich gelöscht. Exportiere bei Bedarf vorher den PDF-Bericht oder CSV-Export.',
      purgeConfirmBtn: 'Endgültig löschen',
      purgedToast: 'Alle Umfragedaten wurden dauerhaft gelöscht.',
      purgedNoticeTitle: 'Umfragedaten gelöscht',
      purgedNoticeDesc:
        'Alle Einladungen und Antworten wurden am {date} endgültig gelöscht.',
      retentionHint:
        'Alle Umfragedaten werden 3 Monate nach Anlassende automatisch gelöscht.',
      kpiResponseRate: 'Rücklaufquote',
      kpiResponses: 'Antworten',
      kpiOverallScore: 'Gesamtnote',
      kpiReturnYes: 'Wieder dabei (Ja)',
      overallRatingsTitle: 'Bewertungen gesamt',
      returnIntentTitle: 'Teilnahme nächstes Jahr',
      customResultsTitle: 'Auswertung eigene Fragen',
      byTournamentTitle: 'Auswertung pro Turnier',
      commentsTitle: 'Freitext-Rückmeldungen',
      followUpTitle: 'Rückmeldewünsche (Opt-in)',
      noResponsesYetTitle: 'Noch keine Antworten eingegangen',
      noResponsesYetDesc:
        'Sobald die ersten Trainer:innen ihr Feedback absenden, erscheint hier die anonyme Auswertung.',
      noCommentsPlaceholder: 'Keine Einträge vorhanden.',
      responsesCountShort: '{count} Antworten',
      averageLabel: 'Ø {avg} / 5',
      exportLabels: {
        documentTitle: 'Turnier-Feedback Auswertung',
        documentSubtitle: 'Anonyme Rückmeldungen der teilnehmenden Trainer:innen',
        eventLabel: 'Anlass',
        clubLabel: 'Verein',
        datesLabel: 'Datum',
        statusLabel: 'Status',
        responseRateLabel: 'Rücklaufquote',
        overallSectionTitle: 'Gesamtergebnis',
        byTournamentSectionTitle: 'Auswertung pro Turnier',
        commentsSectionTitle: 'Freitext-Rückmeldungen',
        customQuestionsSectionTitle: 'Eigene Fragen',
        followUpSectionTitle: 'Rückmeldewünsche (Opt-in)',
        tournamentsColumn: 'Turniere',
        followUpName: 'Kontakt Name',
        followUpEmail: 'Kontakt E-Mail',
        noResponsesLabel: 'Keine Rückmeldungen vorhanden.',
        responsesUnit: 'Antworten',
        footerNote:
          'Erstellt mit Pitcheetah — Anonyme Auswertung ohne Spielerdaten.',
      },
    },
  },
};

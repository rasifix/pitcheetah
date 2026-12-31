export const shiftsDe = {
  shifts: {
    tabLabel: 'Helferplan',
    title: 'Helfer- & Schichtplan',
    subtitle:
      'Plane alle Aufgaben und Schichten anlassweit — auch bereits im Entwurfsmodus.',
    loading: 'Helferplan wird geladen...',
    emptyTitle: 'Noch keine Helferaufgaben angelegt',
    emptyDescription:
      'Erstelle Aufgaben wie Festwirtschaft, Grill, Schiedsrichter oder Aufbau und teile sie in Schichten auf.',
    createTaskBtn: '+ Aufgabe erstellen',
    editTaskBtn: 'Aufgabe bearbeiten',
    deleteTaskBtn: 'Aufgabe löschen',
    addShiftBtn: '+ Schicht',
    addSeriesBtn: 'Zeitblock-Serie',
    addForTournamentsBtn: 'Für Turniere',
    editShiftBtn: 'Bearbeiten',
    deleteShiftBtn: 'Löschen',
    assignVolunteerBtn: '+ Helfer/in einteilen',
    removeVolunteerBtn: 'Entfernen',
    printPdfBtn: 'PDF drucken',
    exportCsvBtn: 'CSV exportieren',
    purgeBtn: 'Helferdaten löschen',
    purgedBannerTitle: 'Helferdaten dauerhaft gelöscht',
    purgedBannerBody:
      'Die personenbezogenen Helferdaten dieses Anlasses wurden am {date} dauerhaft gelöscht. Neue Anmeldungen oder Zuteilungen sind gesperrt.',
    retentionNote:
      'Alle Helferdaten werden automatisch 3 Monate nach Anlassende gelöscht (oder jederzeit früher über «Helferdaten löschen»).',

    // Coverage & views
    coverageSummary:
      '{filled} / {total} Plätze besetzt · {confirmed} bestätigt · {assigned} eingeteilt · {pending} reserviert (30 Min.)',
    dashboardCoverage: '{filled}/{total} Helferplätze besetzt',
    viewByTask: 'Nach Aufgabe',
    viewChronological: 'Chronologisch nach Tag',
    viewByVolunteer: 'Helferliste',
    filterAllDates: 'Alle Tage',
    filterAllCategories: 'Alle Bereiche',
    filterUnfilledOnly: 'Nur offene Schichten',

    // Unlisted share link bar
    shareLinkHeading: 'Ungelisteter Helfer-Anmeldelink',
    shareLinkHint:
      'Dieser Link erscheint nicht auf der öffentlichen Turnierseite. Teile ihn direkt per WhatsApp oder Vereins-E-Mail mit Eltern und Vereinsmitgliedern.',
    signupStatusOpen: 'Selbstanmeldung offen',
    signupStatusClosed: 'Selbstanmeldung geschlossen',
    openSignupBtn: 'Anmeldung öffnen',
    closeSignupBtn: 'Anmeldung schliessen',
    copyLinkBtn: 'Link kopieren',
    linkCopied: 'Helfer-Anmeldelink kopiert.',
    rotateLinkBtn: 'Link erneuern',
    rotateConfirmTitle: 'Ungelisteten Anmeldelink erneuern?',
    rotateConfirmBody:
      'Der bisherige Anmeldelink wird sofort ungültig. Bestehende Helfereinsätze und persönliche Einsatzplan-Links bleiben unverändert gültig.',
    rotateConfirmAction: 'Neuen Link generieren',
    linkRotated: 'Ein neuer ungelisteter Anmeldelink wurde generiert.',

    // Categories, modes, sources, statuses
    categories: {
      SPIELBETRIEB: 'Spielbetrieb',
      FESTWIRTSCHAFT: 'Festwirtschaft',
      LOGISTIK: 'Logistik',
      SONSTIGES: 'Sonstiges',
    },
    modes: {
      OPEN_SELF_SIGNUP: 'Offene Selbstanmeldung',
      ORGANIZER_ASSIGNED_ONLY: 'Nur OK-Zuteilung',
    },
    sources: {
      SELF_SIGNUP: 'Selbstanmeldung',
      ORGANIZER_ASSIGNED: 'OK-Zuteilung',
    },
    statuses: {
      PENDING_VERIFICATION: 'Ausstehend (30 Min.)',
      ASSIGNED: 'Eingeteilt (unbestätigt)',
      CONFIRMED: 'Bestätigt',
    },

    // Task form
    taskModalCreateTitle: 'Neue Helferaufgabe erstellen',
    taskModalEditTitle: 'Helferaufgabe bearbeiten',
    presetsLabel: 'Vereins-Vorlagen (Schnellauswahl)',
    taskTitleLabel: 'Aufgabe / Rolle',
    taskTitlePlaceholder: 'z. B. Festwirtschaft / Kiosk',
    taskCategoryLabel: 'Bereich (optional)',
    taskCategoryNone: 'Kein Bereich',
    taskModeLabel: 'Zuteilungsmodus',
    taskModeOpenHint:
      'Sichtbar über den ungelisteten Helfer-Anmeldelink (Eltern/Mitglieder melden sich selbst an).',
    taskModeOrgHint:
      'Versteckt auf der Anmeldeseite — nur direkte Zuteilung durch das OK (z. B. Schiedsrichter, Aktivteams).',
    taskLocationLabel: 'Einsatzort (optional)',
    taskLocationPlaceholder: 'z. B. Kiosk Halle A, Vorplatz Grill',
    taskInstructionsLabel: 'Hinweise & Aufgabenbeschreibung (optional)',
    taskInstructionsPlaceholder: 'z. B. Kassenübernahme, Handschuhe liegen bereit',
    taskArrivalOffsetLabel: 'Standard-Eintreffen (Min. vorher)',
    taskContactHeading: 'Ressortleitung / Kontaktperson (optional)',
    taskContactNameLabel: 'Name',
    taskContactPhoneLabel: 'Telefon (optional)',
    taskContactEmailLabel: 'E-Mail (optional)',
    notifyAffectedLabel:
      'Betroffene Helfer/innen per E-Mail über die Änderung informieren',
    notifyDeletedLabel:
      'Betroffene Helfer/innen per E-Mail über die Aufhebung informieren',
    notifyRemovedLabel:
      'Entfernte Person per E-Mail informieren',

    // Shift & Series form
    shiftModalCreateTitle: 'Schicht hinzufügen',
    shiftModalEditTitle: 'Schicht bearbeiten',
    seriesModalTitle: 'Zeitblock-Serie erstellen',
    shiftDateLabel: 'Datum',
    shiftStartLabel: 'Startzeit',
    shiftEndLabel: 'Endzeit',
    shiftArrivalLabel: 'Eintreffen vor Ort',
    shiftHeadcountLabel: 'Benötigte Helfer/innen',
    shiftTournamentLabel: 'Verknüpftes Turnier (optional)',
    shiftTournamentNone: 'Kein Turnier verknüpft (anlassweit)',
    shiftNoteLabel: 'Schicht-Notiz (optional)',
    shiftNotePlaceholder: 'z. B. inkl. Kassenabrechnung',
    seriesFromLabel: 'Von',
    seriesToLabel: 'Bis',
    seriesDurationLabel: 'Blockdauer',
    seriesPreviewTitle: 'Vorschau ({count} Schichten)',
    seriesCreateBtn: '{count} Schichten erstellen',
    seriesNoBlocks: 'Zeitraum ergibt keine gültigen Blöcke.',

    // Create shifts for all tournaments modal
    tournamentsModalTitle: 'Schichten für Turniere erstellen',
    tournamentsModalHint:
      'Erstellt pro ausgewähltem Turnier automatisch eine verknüpfte Schicht mit exaktem Turnierdatum, Start- und Endzeit — ideal für Schiedsrichter oder Speaker.',
    tournamentsHeadcountLabel: 'Helfer/innen pro Turnier',
    tournamentsScaleByFieldsLabel: 'Mit Anzahl Spielfelder multiplizieren',
    tournamentsArrivalOffsetLabel: 'Eintreffen vorher (Min.)',
    tournamentsEndBufferLabel: 'Nachlauf danach (Min.)',
    tournamentsSelectHeading: 'Turniere auswählen ({selected} / {total})',
    tournamentsSelectAll: 'Alle auswählen',
    tournamentsSelectNone: 'Keine',
    tournamentsAlreadyLinkedBadge: 'Bereits vorhanden',
    tournamentsWithoutRefereeBadge: 'Ohne Schiedsrichter',
    tournamentsUnscheduledWarning:
      '{count} Turnier(e) sind noch nicht im Tagesplaner platziert und können erst danach übernommen werden.',
    tournamentsNoneScheduled:
      'Noch kein Turnier hat ein Datum und eine Startzeit im Tagesplaner. Platziere zuerst die Turniere im Tagesplaner.',
    tournamentsPreviewMeta: '{date} · {start}–{end} (Eintreffen {arrival}) · {count} Helfer/in(nen)',
    tournamentsCreateBtn: '{count} Turnier-Schichten erstellen',

    // Direct assignment modal
    assignModalTitle: 'Helfer/in direkt einteilen',
    assignModalHint:
      'Der Platz wird sofort als «Eingeteilt» reserviert (ohne Ablaufzeit). Die Person erhält per E-Mail alle Details, eine .ics-Kalenderdatei und ihren persönlichen Einsatzplan-Link (kein Konto nötig).',
    volunteerNameLabel: 'Vor- und Nachname',
    volunteerEmailLabel: 'E-Mail-Adresse',
    volunteerPhoneLabel: 'Telefonnummer (optional)',
    volunteerAffiliationLabel: 'Team / Kind im Verein (optional)',
    volunteerAffiliationPlaceholder: 'z. B. Junioren E1 oder 1. Mannschaft',
    overlapWarningTitle: 'Zeitliche Überschneidung erkannt',
    overlapWarningBody:
      'Für diese E-Mail-Adresse besteht bereits eine überschneidende Schicht in diesem Anlass. Du kannst die Anmeldung trotzdem bestätigen (z. B. Familie mit derselben E-Mail-Adresse).',
    allowOverlapAction: 'Trotz Überschneidung einteilen',
    allowOverlapSignupAction: 'Trotz Überschneidung anmelden',
    autocompleteHint:
      'Tippe zum Suchen bereits erfasster Helfer/innen oder gib eine neue Person ein.',
    autocompleteOverlapBadge: 'Überschneidung',

    // Volunteer directory (Helferliste)
    volunteerListSearchLabel: 'Helferliste durchsuchen',
    volunteerListSearchPlaceholder: 'Nach Name, E-Mail, Telefon, Team oder Aufgabe suchen...',
    volunteerListEmptyTitle: 'Noch keine Helfer/innen eingetragen',
    volunteerListEmptyDescription:
      'Sobald Helfer/innen sich selbst anmelden oder direkt eingeteilt werden, erscheinen sie hier gesammelt mit allen Schichten.',
    volunteerListNoMatches: 'Keine Helfer/innen entsprechen deiner Suche.',
    volunteerSingleShift: '1 Schicht',
    volunteerMultiShifts: '{count} Schichten',

    // Confirm dialogs
    deleteTaskConfirmTitle: 'Aufgabe löschen?',
    deleteTaskConfirmBody:
      'Die Aufgabe «{title}» inklusive aller zugehörigen Schichten und Einteilungen wird dauerhaft gelöscht.',
    deleteShiftConfirmTitle: 'Schicht löschen?',
    deleteShiftConfirmBody:
      'Die Schicht am {date} ({time}) inklusive aller Einteilungen wird dauerhaft gelöscht.',
    removeAssignmentConfirmTitle: 'Helfer/in aus Schicht entfernen?',
    removeAssignmentConfirmBody:
      '{name} wird aus dieser Schicht entfernt und der Platz wird sofort wieder frei.',
    purgeConfirmTitle: 'Alle Helferdaten dauerhaft löschen?',
    purgeConfirmBody:
      'Alle Helfereinteilungen, Namen, E-Mail-Adressen, Telefonnummern und persönlichen Links dieses Anlasses werden unwiderruflich gelöscht. Die Selbstanmeldung wird geschlossen.',
    purgeConfirmAction: 'Helferdaten endgültig löschen',

    // Feedback toasts
    taskCreated: 'Aufgabe erstellt.',
    taskUpdated: 'Aufgabe aktualisiert.',
    taskDeleted: 'Aufgabe gelöscht.',
    shiftsCreated: 'Schichten erstellt.',
    shiftUpdated: 'Schicht aktualisiert.',
    shiftDeleted: 'Schicht gelöscht.',
    volunteerAssigned: 'Helfer/in eingeteilt und per E-Mail benachrichtigt.',
    volunteerRemoved: 'Helfereinsatz entfernt.',
    volunteersPurged: 'Alle Helferdaten wurden dauerhaft gelöscht.',
    slotsBadge: '{filled}/{total} besetzt',
    arrivalPrefix: 'Eintreffen',
    noShiftsForTask: 'Noch keine Schichten unter dieser Aufgabe.',
    noMatchingShifts: 'Keine Schichten entsprechen dem aktuellen Filter.',
    emptySlotText: 'Offener Platz',
    contactPrefix: 'Ressortleitung',

    // UI-08 Unlisted Volunteer Self-Signup
    board: {
      eyebrow: 'Helfereinsatz',
      title: 'Helfer-Anmeldung',
      loading: 'Offene Schichten werden geladen...',
      invalidTitle: 'Anmeldelink ungültig',
      invalidDescription:
        'Dieser Helfer-Anmeldelink ist ungültig oder wurde vom OK erneuert. Bitte frage beim Veranstalter nach dem aktuellen Link.',
      closedTitle: 'Helfer-Anmeldung geschlossen',
      closedDescription:
        'Für «{event}» ist die Online-Helferanmeldung derzeit geschlossen. Bei Fragen wende dich bitte direkt an das OK.',
      signedInInstantNotice:
        'Du bist als {email} angemeldet — deine Schichten werden sofort definitiv bestätigt (kein zusätzlicher E-Mail-Klick nötig) und erscheinen auch in deinem Konto.',
      spotsLeft: '{remaining} von {total} Plätzen frei',
      fullBadge: 'Besetzt',
      selectedBadge: 'Ausgewählt',
      selectShiftLabel: 'Schicht auswählen',
      noOpenTasksTitle: 'Aktuell keine offenen Schichten',
      noOpenTasksDescription:
        'Derzeit sind keine Schichten zur Selbstanmeldung verfügbar.',
      formHeading: 'Deine Angaben ({count} ausgewählte Schichten)',
      noCancelNotice:
        'Hinweis: Helfereinsätze können nicht online storniert werden. Falls du verhindert bist, melde dich bitte direkt beim OK oder der Ressortleitung.',
      submitBtn: 'Verbindlich anmelden',
      submittingBtn: 'Anmeldung wird gesendet...',
      intraOverlapWarning:
        'Hinweis: Mindestens zwei deiner ausgewählten Schichten überschneiden sich zeitlich. Falls du mehrere Personen über dieselbe E-Mail anmeldest, kannst du trotzdem fortfahren.',
      pendingTitle: 'Noch ein Klick: Bitte E-Mail bestätigen',
      pendingBody:
        'Deine {count} ausgewählten Schichten sind für 30 Minuten (bis {time} Uhr) reserviert. Klicke auf den Bestätigungslink in der E-Mail an {email}, um deinen Einsatz definitiv zu sichern.',
      confirmedTitle: 'Vielen Dank — dein Einsatz ist bestätigt!',
      confirmedBody:
        'Wir haben dir eine Bestätigung mit Kalendereinladung (.ics) und deinem persönlichen Einsatzplan-Link per E-Mail gesendet.',
      openPersonalBtn: 'Persönlichen Einsatzplan öffnen',
      downloadIcsBtn: 'Kalenderdatei (.ics) herunterladen',
    },

    // /shifts/verify Guest 30-min verification
    verify: {
      eyebrow: 'Helfereinsatz bestätigen',
      loading: 'Deine Anmeldung wird bestätigt...',
      successTitle: 'Helfereinsatz definitiv bestätigt!',
      successBody:
        'Vielen Dank! Deine {count} Schichten sind fix eingetragen. Eine Bestätigung mit Kalendereinladung (.ics) wurde per E-Mail versendet.',
      expiredTitle: 'Reservierung abgelaufen',
      expiredBody:
        'Die 30-Minuten-Reservierung ist leider abgelaufen und der Platz wurde wieder freigegeben. Bitte öffne den Helfer-Anmeldelink erneut.',
      invalidTitle: 'Bestätigungslink ungültig',
      invalidBody:
        'Dieser Link ist ungültig oder wurde bereits verwendet.',
    },

    // UI-09 Personal Shift Page (bookmark & account view)
    personal: {
      eyebrow: 'Mein Einsatzplan',
      title: 'Meine Helfereinsätze',
      loading: 'Einsatzplan wird geladen...',
      invalidTitle: 'Einsatzplan nicht gefunden',
      invalidDescription:
        'Dieser persönliche Link ist ungültig oder die Anlassdaten wurden bereits gelöscht.',
      signInHint:
        'Öffne deinen persönlichen Einsatzplan-Link aus deiner Bestätigungs-E-Mail oder melde dich mit deinem Pitcheetah-Konto an.',
      emptyTitle: 'Keine aktiven Helfereinsätze',
      emptyDescription:
        'Aktuell sind keine Helfereinsätze für dich eingetragen.',
      arrivalHighlight: 'Eintreffen bis {time} Uhr',
      shiftTimeLabel: 'Schicht: {start} – {end} Uhr',
      confirmShiftBtn: 'Einsatz bestätigen',
      confirmingBtn: 'Wird bestätigt...',
      confirmedToast: 'Vielen Dank — dein Helfereinsatz ist bestätigt.',
      downloadIcsBtn: 'Kalender (.ics)',
      downloadAllIcsBtn: 'Alle Schichten (.ics)',
      linkedTournamentNote: 'Schiedsrichter koordinieren die Feldeinteilung vor Ort selbstständig.',
      viewLiveScheduleBtn: 'Live-Spielplan öffnen',
      changeNotice:
        'Verhindert oder Frage zur Schicht? Eine Online-Abmeldung ist nicht möglich — bitte kontaktiere direkt {contact}.',
      bookmarkHint:
        'Tipp: Speichere diese Seite als Lesezeichen auf deinem Smartphone, damit du am Turniertag alle Zeiten sofort griffbereit hast.',
      profileLinkTitle: 'Meine Helfereinsätze',
      profileLinkDesc:
        'Sieh alle deine zugeteilten und bestätigten Helfereinsätze über alle Anlässe hinweg ein.',
      profileLinkBtn: 'Einsatzplan öffnen',
    },

    // Export labels
    export: {
      documentTitle: 'Helferplan',
      eventLabel: 'Anlass',
      clubLabel: 'Verein',
      venueLabel: 'Ort',
      datesLabel: 'Daten',
      coverageLabel: 'Besetzung',
      dateColumn: 'Datum',
      arrivalColumn: 'Eintreffen',
      timeColumn: 'Schicht',
      taskColumn: 'Aufgabe',
      categoryColumn: 'Bereich',
      modeColumn: 'Modus',
      locationColumn: 'Einsatzort',
      tournamentColumn: 'Turnier',
      volunteerColumn: 'Helfer/in',
      emailColumn: 'E-Mail',
      phoneColumn: 'Telefon',
      affiliationColumn: 'Team / Kind',
      sourceColumn: 'Quelle',
      statusColumn: 'Status',
      noteColumn: 'Notiz',
      contactColumn: 'Ressortleitung',
      openSlotLabel: 'Offen',
      emptyPlanLabel: 'Noch keine Schichten erfasst.',
      footerNote:
        'Erstellt mit Pitcheetah · Helferdaten werden 3 Monate nach Anlassende automatisch gelöscht.',
    },
  },
} as const;

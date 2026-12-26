import type { Locale } from '@pitcheetah/shared/domain/types';

export interface Slice2Dictionary {
  navOrganizer: string;
  navMyRegistrations: string;
  loadingDirectory: string;
  directoryLoadError: string;
  registerTeam: string;
  registrationOpensAt: string;
  registration: {
    eyebrow: string;
    title: string;
    subtitle: string;
    selectTeamsHeading: string;
    addAnotherTeam: string;
    removeTeam: string;
    tournamentLabel: string;
    clubNameLabel: string;
    teamNameLabel: string;
    teamNamePlaceholder: string;
    fullTeamNameLabel: string;
    trainerSectionHeading: string;
    trainerNameLabel: string;
    trainerEmailLabel: string;
    trainerPhoneLabel: string;
    sameResponsibleLabel: string;
    teamResponsibleHeading: string;
    teamResponsibleNameLabel: string;
    teamResponsibleEmailLabel: string;
    teamResponsiblePhoneLabel: string;
    registeredByLabel: string;
    optionalAccountLabel: string;
    optionalAccountDesc: string;
    submitButton: string;
    waitlistWarning: string;
    noOpenTournaments: string;
    lockedNotice: string;
    closedNotice: string;
    closedWithoutDeadline: string;
    accountRequired: string;
    accountHint: string;
    signInOrCreate: string;
    verifyTitle: string;
    verifyHint: string;
    coachVerificationSent: string;
    submitFailed: string;
    incomplete: string;
    sending: string;
    teamNumber: string;
    confirmedTitle: string;
    confirmedEmailHint: string;
    openManagePortal: string;
  };
  trainerPortal: {
    eyebrow: string;
    title: string;
    invalidToken: string;
    teamSwitcherLabel: string;
    statusLabel: string;
    teamResponsibleHeading: string;
    teamResponsibleHint: string;
    saveResponsibleBtn: string;
    responsibleSavedFeedback: string;
    editResponsibleBtn: string;
    cancelRegistrationBtn: string;
    cancelModalTitle: string;
    cancelModalBody: string;
    cancelPolicyCheckbox: string;
    cancelPaidRefundHint: string;
    tournamentCancelledBanner: string;
    cancelLockedNotice: string;
    loadingWorkspace: string;
    loadingRegistration: string;
    missingRegistration: string;
    verificationRequired: string;
    verifyAccount: string;
    minimumPassword: string;
    passwordHint: string;
    forgotPassword: string;
    coachSaveFailed: string;
    playersSaveFailed: string;
    unverifiedCoach: string;
    verifyCoach: string;
    playerListHeading: string;
    playerListAfterConfirmation: string;
    cancelRegistration: string;
    cancelPolicy: string;
    cancelAccept: string;
    cancelCharge: string;
    cancelSuccess: string;
    playerListMissingWarning: string;
    privacyBanner: string;
    squadCount: string;
    squadOverLimit: string;
    addPlayer: string;
    savePlayers: string;
    savedFeedback: string;
    lockedAfterKickoff: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    jerseyNumber: string;
    remove: string;
    magicAccess: {
      eyebrow: string;
      requestTitle: string;
      requestSubtitle: string;
      emailLabel: string;
      sendLinkBtn: string;
      demoFillBtn: string;
      sentTitle: string;
      sentNeutralNotice: string;
      prototypeOpenLinkBtn: string;
      requestAnotherBtn: string;
      invalidLinkTitle: string;
      invalidLinkDesc: string;
      overviewTitle: string;
      overviewSubtitle: string;
      noRegistrationsTitle: string;
      noRegistrationsDesc: string;
      roleCoachBadge: string;
      roleSubmitterBadge: string;
      manageTeamBtn: string;
    };
  };
  regStatus: {
    PENDING: string;
    CONFIRMED: string;
    PAID: string;
    WAITLISTED: string;
    CANCELLED: string;
    NO_SHOW: string;
  };
  platformAdmin: {
    title: string; subtitle: string; invitations: string; users: string; email: string;
    expiryDays: string; sendInvitation: string; revoke: string; pending: string;
    accepted: string; revoked: string; expired: string; searchUsers: string;
    assignAdmin: string; platformAdminRole: string; eventRoles: string; organizerRole: string;
    trainerRole: string; trainerAsSubmitter: string; trainerAsCoach: string; trainerAsBoth: string; pilotAccess: string; yes: string; no: string; loadFailed: string;
    sent: string; emptyInvitations: string; emptyUsers: string; expiresAt: string;
    invitedBy: string; emailVerification: string; verified: string; unverified: string;
    accessRequired: string; pilotAccessRequired: string; acceptInvitation: string; createEventAccess: string; bootstrapTitle: string;
  };
  accountDeletion: {
    title: string; subtitle: string; requestButton: string; cancelRequest: string;
    impactHeading: string; noHandover: string; activeUntilAccepted: string;
    roleOrganizer: string; roleTrainer: string; successorEmail: string;
    pending: string; accepted: string; emptyPending: string; loadFailed: string;
    requestFailed: string; requestCreated: string; acceptButton: string;
    acceptFailed: string; acceptedFeedback: string; deletionComplete: string; selfDeletionComplete: string;
    confirmTitle: string; confirmBody: string; confirmButton: string; cancelConfirm: string;
    replaceButton: string; emailMismatch: string; lastAdmin: string;
    cancelledTournamentNote: string; signInRequired: string;
    acceptancePrompt: string;
  };
  profile: { title: string; subtitle: string; name: string; email: string; phone: string; defaultClub: string; notProvided: string; deleteAccount: string; signInRequired: string };
  organizer: {
    authTitle: string;
    authSubtitle: string;
    signInTab: string;
    signUpTab: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signUpBtn: string;
    fillDemoBtn: string;
    demoHint: string;
    invalidLogin: string;
    emailExists: string;
    signOut: string;
    dashboardEyebrow: string;
    dashboardTitle: string;
    createEventBtn: string;
    privateBadge: string;
    publishedBadge: string;
    openWorkspace: string;
    tournamentsCount: string;
    wizardTitle: string;
    wizardStep1: string;
    wizardStep2: string;
    wizardStep3: string;
    eventName: string;
    clubName: string;
    regionalAssociation: string;
    regionalAssociationPlaceholder: string;
    venue: string;
    contactEmail: string;
    eventDescription: string;
    eventDescriptionPlaceholder: string;
    saveEventDescription: string;
    startDate: string;
    endDate: string;
    tournamentDaysLabel: string;
    tournamentDaysHint: string;
    addDayInputLabel: string;
    addDayBtn: string;
    addNextDayBtn: string;
    addNextWeekBtn: string;
    addNextWeekendBtn: string;
    removeDayAria: string;
    dayHasTournamentsHint: string;
    atLeastOneDayHint: string;
    dateUnscheduledOption: string;
    demoAccountsHeading: string;
    dayStartTime: string;
    dayEndTime: string;
    privateNote: string;
    nextStep: string;
    prevStep: string;
    createPrivateEvent: string;
    addTournamentTitle: string;
    customName: string;
    sfvCategory: string;
    strengthLevel: string;
    date: string;
    startTime: string;
    maxTeams: string;
    groupCount: string;
    fieldCount: string;
    playersOnPitch: string;
    maxSquadSize: string;
    entryFeeDisplay: string;
    withReferee: string;
    playingMode: string;
    includeLowerPlacement: string;
    playTimeMinutes: string;
    pauseMinutes: string;
    rulePreset: string;
    showScoresPublicly: string;
    playerListPolicyLabel: string;
    playerListMandatory: string;
    playerListNone: string;
    noPlayerListNotice: string;
    overlapWarning: string;
    saveTournament: string;
    addTournamentBtn: string;
    loadingEvent: string;
    missingEvent: string;
    loadingActivities: string;
    pendingInvitesTitle: string;
    invitedStatus: string;
    revokeInvite: string;
    inviteFailed: string;
    newDeskPassword: string;
    deskPasswordLabel: string;
    deskPasswordHint: string;
    publishFailed: string;
    actionFailed: string;
    unverifiedContact: string;
    verifyBeforePublish: string;
    contactWarning: string;
    contactSent: string;
    enterContactCode: string;
    resendContactCode: string;
    wsTabOverview: string;
    wsTabRegistrations: string;
    eventRegistrationsSubtitle: string;
    eventRegistrationsLoading: string;
    eventRegistrationsEmpty: string;
    selectAllPending: string;
    clearSelection: string;
    confirmSelected: string;
    confirmingSelected: string;
    batchConfirmSuccess: string;
    batchConfirmRejected: string;
    selectedCount: string;
    wsTabPlanner: string;
    wsTabActivity: string;
    wsTabRegulations: string;
    wsTabSettings: string;
    publishEventBtn: string;
    cancelledBadge: string;
    cancelEventBtn: string;
    cancelEventModalTitle: string;
    cancelEventModalDesc: string;
    cancelTournamentBtn: string;
    cancelTournamentModalTitle: string;
    cancelTournamentModalDesc: string;
    cancellationReasonLabel: string;
    confirmCancelAction: string;
    refundOpenBadge: string;
    refundDoneBadge: string;
    markRefundDoneBtn: string;
    publishModalTitle: string;
    editRegistrationWindowTitle: string;
    publishNowOption: string;
    publishScheduledOption: string;
    publishDateLabel: string;
    publishTimeLabel: string;
    publishCloseDateLabel: string;
    publishCloseTimeLabel: string;
    confirmPublish: string;
    regOpensLabel: string;
    regClosesLabel: string;
    editRegistrationWindowBtn: string;
    saveRegistrationWindowBtn: string;
    deadlineMustFollowOpening: string;
    openingTimeLocked: string;
    coOrganizersHeading: string;
    inviteEmailLabel: string;
    inviteBtn: string;
    removeBtn: string;
    sharedDeskHeading: string;
    eventCode: string;
    deskPassword: string;
    rotatePasswordBtn: string;
    emailLogHeading: string;
    activityLog: {
      heading: string;
      subtitle: string;
      filterAll: string;
      filterRegistrations: string;
      filterCancellations: string;
      filterOperations: string;
      emailSentPrefix: string;
      openLinkBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      types: {
        REGISTRATION_RECEIVED: string;
        REGISTRATION_WAITLISTED: string;
        CONFIRMATION_SENT: string;
        PAYMENT_RECORDED: string;
        CANCELLATION_RECEIVED: string;
        REFUND_PROCESSED: string;
        PLAYER_LIST_UPDATED: string;
        COACH_UPDATED: string;
        SCHEDULE_PUBLISHED: string;
        EVENT_PUBLISHED: string;
        EVENT_REGISTRATION_WINDOW_UPDATED: string;
        EVENT_UNPUBLISHED: string;
        EVENT_CANCELLED: string;
        TOURNAMENT_CANCELLED: string;
        CO_ORGANIZER_INVITED: string;
        NO_SHOW_RECORDED: string;
        PLAYER_LISTS_PURGED: string;
      };
    };
    saveEventRegs: string;
    manageTournament: string;
    duplicateTournamentBtn: string;
    loadingTournament: string;
    missingTournament: string;
    loadingRegistrations: string;
    saveChangeError: string;
    tTabRegistrations: string;
    tTabPlayers: string;
    tTabSchedule: string;
    tTabRulesMatchday: string;
    addTeamManualBtn: string;
    confirmBtn: string;
    markPaidBtn: string;
    waitlistBtn: string;
    promoteBtn: string;
    cancelBtn: string;
    capacityFullWarning: string;
    playersPrivacyHeading: string;
    purgeNotice: string;
    purgeNowBtn: string;
    purgeConfirm: string;
    purgedDone: string;
    ageOk: string;
    ageReview: string;
    autoGenerateBtn: string;
    publishScheduleBtn: string;
    schedulePublishedBadge: string;
    moveToGroupLabel: string;
    sameClubWarning: string;
    groupBoardHeading: string;
    groupBoardHint: string;
    unassignedTeamsHeading: string;
    dropTeamHere: string;
    unassignedOption: string;
    swapBadge: string;
    unassignDropHint: string;
    shareLinksHeading: string;
    publicLinkLabel: string;
    tvLinkLabel: string;
    copyLink: string;
    copied: string;
    printQr: string;
    needAtLeastTwoTeams: string;
    tieResolverTitle: string;
    tieResolverDesc: string;
    moveUp: string;
    moveDown: string;
    confirmOrderBtn: string;
    forfeitHeading: string;
    forfeitDesc: string;
    selectNoShowTeam: string;
    markNoShowBtn: string;
    overrideHeading: string;
    overrideDesc: string;
    saveOverride: string;
    forfeitHome: string;
    forfeitAway: string;
    editFormatHeading: string;
    schedulePreviewBadge: string;
    schedulePreviewNote: string;
    groupsPreviewHeading: string;
    knockoutTableauHeading: string;
    placementTableauHeading: string;
    directPlacementHeading: string;
    estimatedEndLabel: string;
    timeGuidelines: {
      overviewWarningBanner: string;
      minPlayTimeShortBadge: string;
      maxPresenceLongBadge: string;
      summaryStats: string;
    };
    modes: {
      GROUP_ONLY: string;
      GROUP_AND_PLACEMENT: string;
      GROUP_AND_KNOCKOUT: string;
      GROUP_AND_KNOCKOUT_PLACEMENT: string;
    };
    wizard: {
      stepOf: string;
      stepLabels: {
        event: string;
        category: string;
        strengthLevel: string;
        name: string;
        datetime: string;
        teams: string;
        groups: string;
        fields: string;
        mode: string;
        playTime: string;
        pause: string;
        rules: string;
        format: string;
        scores: string;
        playerList: string;
        review: string;
        tournaments: string;
        planner: string;
        account: string;
      };
      qEventTitle: string;
      qEventSubtitle: string;
      qCategoryTitle: string;
      qCategorySubtitle: string;
      qStrengthTitle: string;
      qStrengthSubtitle: string;
      qNameTitle: string;
      qNameSubtitle: string;
      qDatetimeTitle: string;
      qDatetimeSubtitle: string;
      categoryGroupJunioren: string;
      categoryGroupJuniorinnen: string;
      allowedBirthYearsLabel: string;
      andYounger: string;
      birthYearShortPrefix: string;
      ageInvalidWarning: string;
      ageYoungerPlayingUp: string;
      birthYearWarningBanner: string;
      qTeamsTitle: string;
      qTeamsSubtitle: string;
      qGroupsTitle: string;
      qGroupsSubtitle: string;
      qFieldsTitle: string;
      qFieldsSubtitle: string;
      qModeTitle: string;
      qModeSubtitle: string;
      qPlayTimeTitle: string;
      qPlayTimeSubtitle: string;
      qPauseTitle: string;
      qPauseSubtitle: string;
      qRulesTitle: string;
      qRulesSubtitle: string;
      qFormatTitle: string;
      qFormatSubtitle: string;
      qScoresTitle: string;
      qScoresSubtitle: string;
      qPlayerListTitle: string;
      qPlayerListSubtitle: string;
      qReviewTitle: string;
      qReviewSubtitle: string;
      customNumberLabel: string;
      teamsPerGroupHint: string;
      matchesSummaryHint: string;
      modeDescriptions: {
        GROUP_ONLY: string;
        GROUP_AND_PLACEMENT: string;
        GROUP_AND_KNOCKOUT: string;
        GROUP_AND_KNOCKOUT_PLACEMENT: string;
      };
      presetDescriptions: {
        SFV_INDOOR_FUTSAL: string;
        SFV_INDOOR_HALL: string;
        SFV_OUTDOOR: string;
        KINDERFUSSBALL: string;
      };
      scoresPublicTitle: string;
      scoresPublicDesc: string;
      scoresHiddenTitle: string;
      scoresHiddenDesc: string;
      playerListMandatoryTitle: string;
      playerListMandatoryDesc: string;
      playerListNoneTitle: string;
      playerListNoneDesc: string;
      withRefereeTitle: string;
      withoutRefereeTitle: string;
      reviewEditBtn: string;
      matchesCountUnit: string;
      teamsCountUnit: string;
      fieldsCountUnit: string;
      groupsCountUnit: string;
      totalDurationLabel: string;
      startTimeOpenBadge: string;
      startTimeOpenHint: string;
      addToEventBtn: string;
      saveChangesBtn: string;
      addAnotherTournamentBtn: string;
      continueToPlannerBtn: string;
      qTournamentsTitle: string;
      qTournamentsSubtitle: string;
      qPlannerTitle: string;
      qPlannerSubtitle: string;
      removeTournamentBtn: string;
      editingTournamentBanner: string;
      saveAndAddAnotherBtn: string;
      saveAndOpenPlannerBtn: string;
      tournamentSavedBanner: string;
      emptyTournamentsTitle: string;
      emptyTournamentsDesc: string;
      addFirstTournamentBtn: string;
      unscheduledBanner: string;
      openPlannerBtn: string;
      templateCardTitle: string;
      templateCardSubtitle: string;
      templateSelectLabel: string;
      applyTemplateBtn: string;
      templateAppliedBanner: string;
      resetTemplateBtn: string;
      backToReviewBtn: string;
      defaultBadge: string;
      defaultsReviewHint: string;
      templateConfirmStepLabel: string;
      templateConfirmTitle: string;
      templateConfirmSubtitle: string;
      confirmTemplateBtn: string;
    };
    planner: {
      unscheduledHeading: string;
      unscheduledEmpty: string;
      dragHint: string;
      timeLabel: string;
      groupsShort: string;
      fieldsShort: string;
      dailyWindowLabel: string;
      scheduledCount: string;
      freeTimeLabel: string;
      overflowBadge: string;
      overlapBadge: string;
      fitWarningBanner: string;
      allFitBanner: string;
      placeOnDayLabel: string;
      unscheduleBtn: string;
      editBtn: string;
      lockedBadge: string;
      editModalTitle: string;
      durationChangeLabel: string;
      saveEditBtn: string;
      dropHereHint: string;
      earlierBtn: string;
      laterBtn: string;
    };
  };
}

export const SLICE2_DICTIONARIES: Record<Locale, Slice2Dictionary> = {
  de: {
    navOrganizer: 'Organisator',
    navMyRegistrations: 'Meine Anmeldungen',
    loadingDirectory: 'Turniere werden geladen…',
    directoryLoadError: 'Turnierübersicht konnte nicht geladen werden.',
    registerTeam: 'anmelden',
    registrationOpensAt: 'Anmeldung ab',
    registration: {
      eyebrow: 'Anmeldung',
      title: 'Team anmelden',
      subtitle: 'Melde ein oder mehrere Teams direkt über dein Pitcheetah-Konto an. Die Spielerliste kannst du später jederzeit im Trainer-Bereich erfassen.',
      selectTeamsHeading: '2. Teams & Teamverantwortliche',
      addAnotherTeam: '+ Weiteres Team hinzufügen',
      removeTeam: 'Entfernen',
      tournamentLabel: 'Turnier / Kategorie',
      clubNameLabel: 'Verein',
      teamNameLabel: 'Team-Zusatz (optional)',
      teamNamePlaceholder: 'z.B. orange, schwarz, a',
      fullTeamNameLabel: 'Voller Teamname',
      trainerSectionHeading: '1. Deine Kontaktdaten (Standard-Teamverantwortliche/r)',
      trainerNameLabel: 'Vor- und Nachname',
      trainerEmailLabel: 'E-Mail',
      trainerPhoneLabel: 'Telefonnummer',
      sameResponsibleLabel: 'Anmeldende Person ist Teamverantwortliche/r (Trainer) dieses Teams',
      teamResponsibleHeading: 'Teamverantwortliche/r (Trainer)',
      teamResponsibleNameLabel: 'Name Teamverantwortliche/r',
      teamResponsibleEmailLabel: 'E-Mail Teamverantwortliche/r',
      teamResponsiblePhoneLabel: 'Telefon Teamverantwortliche/r',
      registeredByLabel: 'Angemeldet durch',
      optionalAccountLabel: 'Anmeldung zusätzlich mit einem Account verknüpfen (optional)',
      optionalAccountDesc: 'Kein Account nötig — du erhältst in jedem Fall einen privaten Link per E-Mail.',
      submitButton: 'Anmeldung absenden',
      waitlistWarning: 'Dieses Turnier ist voll — neue Teams kommen automatisch auf die Warteliste.',
      noOpenTournaments: 'Aktuell sind keine Turniere dieses Anlasses zur Anmeldung geöffnet.',
      lockedNotice: 'Die Anmeldung öffnet erst am',
      closedNotice: 'Die Anmeldefrist ist abgelaufen am',
      closedWithoutDeadline: 'Die Anmeldung ist geschlossen, da keine Anmeldefrist festgelegt ist.',
      accountRequired: 'Pitcheetah-Konto erforderlich',
      accountHint: 'Für die Team-Anmeldung benötigst du ein kostenloses Pitcheetah-Konto mit bestätigter E-Mail-Adresse. Damit kannst du deine Spielerlisten jederzeit pflegen und Quittungen herunterladen.',
      signInOrCreate: 'Anmelden oder Konto erstellen',
      verifyTitle: 'E-Mail-Adresse noch nicht bestätigt',
      verifyHint: 'Bitte bestätige zuerst deine E-Mail-Adresse ({email}) über den Link in deinem Postfach, bevor du Teams anmeldest.',
      coachVerificationSent: 'Für abweichende Trainer-E-Mail-Adressen wurde eine Bestätigungs-E-Mail versendet.',
      submitFailed: 'Anmeldung konnte nicht übermittelt werden.',
      incomplete: 'Bitte prüfe die Kontaktdaten und wähle für jedes Team einen Verein und ein offenes Turnier aus.',
      sending: 'Wird gesendet…',
      teamNumber: 'Team #{number}',
      confirmedTitle: 'Anmeldung eingegangen',
      confirmedEmailHint: 'Wir haben eine Bestätigung deiner Anmeldung gesendet an:',
      openManagePortal: 'Team-Portal & Spielerliste öffnen',
    },
    trainerPortal: {
      eyebrow: 'Trainer-Bereich',
      title: 'Meine Anmeldungen & Spielerliste',
      invalidToken: 'Dieser Verwaltungslink ist ungültig.',
      teamSwitcherLabel: 'Team auswählen',
      statusLabel: 'Anmeldestatus',
      teamResponsibleHeading: 'Teamverantwortliche/r (Trainer)',
      teamResponsibleHint: 'Jedes Team benötigt einen Teamverantwortlichen mit E-Mail und Telefonnummer (kann jederzeit bis Turnierbeginn angepasst werden).',
      saveResponsibleBtn: 'Teamverantwortliche/n speichern',
      responsibleSavedFeedback: 'Teamverantwortliche/r gespeichert',
      editResponsibleBtn: 'Trainer bearbeiten',
      cancelRegistrationBtn: 'Anmeldung annullieren',
      cancelModalTitle: 'Anmeldung annullieren?',
      cancelModalBody: 'Möchtest du diese Anmeldung wirklich annullieren?',
      cancelPolicyCheckbox: 'Ich habe die Annullationsbedingungen gelesen und akzeptiere sie (der Organisator wird sofort per E-Mail benachrichtigt).',
      cancelPaidRefundHint: 'Hinweis: Da der Turniereinsatz bereits bezahlt wurde, erfolgt eine allfällige Rückerstattung gemäss den Annullationsbedingungen über den Organisator.',
      tournamentCancelledBanner: 'Dieses Turnier wurde vom Organisator abgesagt.',
      cancelLockedNotice: 'Deine Teilnahme ist bereits bestätigt oder bezahlt. Eine Abmeldung ist nur noch direkt über den Organisator möglich (bitte Annullationsbedingungen im Turnierreglement beachten):',
      loadingWorkspace: 'Trainerbereich wird geladen…',
      loadingRegistration: 'Anmeldung wird geladen…',
      missingRegistration: 'Anmeldung nicht gefunden oder kein Zugriff.',
      verificationRequired: 'E-Mail-Bestätigung erforderlich',
      verifyAccount: 'Bitte bestätige zuerst deine E-Mail-Adresse ({email}), um deine Teams, Kader und Anmeldungen zu verwalten.',
      minimumPassword: 'Das Passwort muss mindestens 8 Zeichen lang sein.',
      passwordHint: 'mind. 8 Zeichen',
      forgotPassword: 'Passwort vergessen?',
      coachSaveFailed: 'Trainerdaten konnten nicht gespeichert werden.',
      playersSaveFailed: 'Spielerliste konnte nicht gespeichert werden.',
      unverifiedCoach: 'E-Mail unbestätigt',
      verifyCoach: 'Die Trainer-E-Mail ({email}) wurde noch nicht bestätigt.',
      playerListHeading: 'Spielerliste (obligatorisch)',
      playerListAfterConfirmation: 'Die Spielerliste ist nach Bestätigung der Anmeldung verfügbar.',
      cancelRegistration: 'Anmeldung annullieren',
      cancelPolicy: 'Offene Anmeldungen und Wartelistenplätze sind kostenlos annullierbar. Für bestätigte oder bezahlte Teams gilt bis 30 Tage vor dem Turnier keine Gebühr, 29 bis 7 Tage vorher 50 % und ab 6 Tagen vorher bis zum Anpfiff 100 % des Startgelds.',
      cancelAccept: 'Ich akzeptiere die Annullierungsbedingungen des Turnierreglements.',
      cancelCharge: 'Annullierungsgebühr',
      cancelSuccess: 'Anmeldung annulliert',
      playerListMissingWarning: 'Für dieses Turnier ist eine Spielerliste obligatorisch. Bitte vor Turnierbeginn erfassen.',
      privacyBanner: 'Datenschutz: Spielerdaten sind strikt privat für den Organisator (Alterskontrolle). Sämtliche Turnierdaten werden drei Monate nach Anlassende automatisch gelöscht.',
      squadCount: 'Spieler erfasst',
      squadOverLimit: 'Hinweis: Maximale Kadergrösse überschritten.',
      addPlayer: '+ Spieler/in hinzufügen',
      savePlayers: 'Spielerliste speichern',
      savedFeedback: 'Spielerliste gespeichert',
      lockedAfterKickoff: 'Das Turnier hat bereits begonnen — Änderungen an der Spielerliste bitte direkt beim Organisator melden.',
      firstName: 'Vorname',
      lastName: 'Nachname',
      dateOfBirth: 'Geburtsdatum',
      jerseyNumber: 'Nr.',
      remove: 'Entfernen',
      magicAccess: {
        eyebrow: 'Passwortloser Zugang — Magic Link',
        requestTitle: 'Alle meine Anmeldungen finden',
        requestSubtitle: 'Gib deine E-Mail-Adresse ein. Wir senden dir einen einmaligen Magic Link (24h gültig), über den du alle deine Teams über sämtliche Anlässe hinweg siehst — ohne Account.',
        emailLabel: 'Deine E-Mail-Adresse',
        sendLinkBtn: 'Magic Link senden',
        demoFillBtn: 'Demo-Trainer ausfüllen',
        sentTitle: 'Magic Link gesendet',
        sentNeutralNotice: 'Falls für diese E-Mail-Adresse Team-Anmeldungen existieren, haben wir dir soeben einen persönlichen Magic Link gesendet.',
        prototypeOpenLinkBtn: 'Magic Link jetzt öffnen (Prototyp-Vorschau) →',
        requestAnotherBtn: 'Andere E-Mail eingeben',
        invalidLinkTitle: 'Magic Link ungültig oder abgelaufen',
        invalidLinkDesc: 'Bitte fordere einen neuen Magic Link an, um deine Anmeldungen abzurufen.',
        overviewTitle: 'Meine Anmeldungen & Turniere',
        overviewSubtitle: 'Alle Teams über sämtliche Anlässe, bei denen deine E-Mail als Teamverantwortliche/r oder anmeldende Person hinterlegt ist.',
        noRegistrationsTitle: 'Keine Anmeldungen gefunden',
        noRegistrationsDesc: 'Für diese E-Mail-Adresse sind aktuell noch keine Team-Anmeldungen vorhanden.',
        roleCoachBadge: 'Teamverantwortliche/r',
        roleSubmitterBadge: 'Angemeldet durch dich',
        manageTeamBtn: 'Team verwalten →',
      },
    },
    regStatus: {
      PENDING: 'Ausstehend',
      CONFIRMED: 'Bestätigt',
      PAID: 'Bezahlt',
      WAITLISTED: 'Warteliste',
      CANCELLED: 'Annulliert',
      NO_SHOW: 'Nicht erschienen',
    },
    platformAdmin: {
      title: 'Platform Admin', subtitle: 'Pilotzugang und Benutzerrollen verwalten.', invitations: 'Piloteinladungen', users: 'Benutzer', email: 'E-Mail-Adresse', expiryDays: 'Gültig für (Tage)', sendInvitation: 'Einladung senden', acceptInvitation: 'Piloteinladung annehmen', revoke: 'Widerrufen', pending: 'Offen', accepted: 'Eingelöst', revoked: 'Widerrufen', expired: 'Abgelaufen', searchUsers: 'Benutzer suchen', assignAdmin: 'Zum Platform Admin ernennen', platformAdminRole: 'Platform Admin', eventRoles: 'Event-Rollen', organizerRole: 'Organisator', trainerRole: 'Trainer', trainerAsSubmitter: 'Anmeldende Person', trainerAsCoach: 'bestätigte Trainer-E-Mail', trainerAsBoth: 'Anmeldende Person und Trainer', pilotAccess: 'Darf Events erstellen', yes: 'Ja', no: 'Nein', loadFailed: 'Admin-Daten konnten nicht geladen werden.', sent: 'Einladung wurde versendet.', emptyInvitations: 'Noch keine Piloteinladungen.', emptyUsers: 'Keine Benutzer gefunden.', expiresAt: 'Gültig bis', invitedBy: 'Eingeladen von', emailVerification: 'E-Mail', verified: 'Bestätigt', unverified: 'Nicht bestätigt', accessRequired: 'Platform-Admin-Zugriff erforderlich.', pilotAccessRequired: 'Zum Erstellen eines Anlasses ist eine Piloteinladung erforderlich.', createEventAccess: 'Kann neue Turniere organisieren', bootstrapTitle: 'Initialen Admin sicher per IAM-geschütztem Bootstrap-Job ernennen.'
    },
    accountDeletion: {
      title: 'Konto löschen', subtitle: 'Aktive Trainer- und Organisatorrollen zuerst übergeben.', requestButton: 'Löschung anfragen', cancelRequest: 'Löschanfrage abbrechen', impactHeading: 'Diese Rollen brauchen einen Nachfolger', noHandover: 'Für aktive Turniere ist keine Rollenübergabe erforderlich. Nach Bestätigung kannst du dein Konto sofort löschen.', activeUntilAccepted: 'Dein Konto bleibt aktiv und nutzbar, bis alle Nachfolger die Übernahme bestätigt haben. Vorher wird es weder deaktiviert noch gelöscht.', roleOrganizer: 'Organisator', roleTrainer: 'Trainer', successorEmail: 'E-Mail des Nachfolgers', pending: 'Bestätigung ausstehend', accepted: 'Übernahme bestätigt', emptyPending: 'Keine offene Löschanfrage.', loadFailed: 'Löschinformationen konnten nicht geladen werden.', requestFailed: 'Die Löschanfrage konnte nicht erstellt werden.', requestCreated: 'Nachfolger wurden benachrichtigt. Dein Konto bleibt aktiv, bis alle Übernahmen bestätigt sind.', acceptButton: 'Rolle übernehmen', acceptFailed: 'Die Rollenübernahme konnte nicht bestätigt werden.', acceptedFeedback: 'Rollenübernahme bestätigt.', deletionComplete: 'Das angefragte Konto wurde gelöscht. Du bleibst angemeldet.', selfDeletionComplete: 'Dein Konto wurde endgültig gelöscht und du wurdest abgemeldet.', confirmTitle: 'Konto endgültig löschen?', confirmBody: 'Das Konto und alle gespeicherten Trainer-Kader werden gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.', confirmButton: 'Konto löschen', cancelConfirm: 'Zurück', replaceButton: 'Nachfolger speichern', emailMismatch: 'Melde dich mit der E-Mail-Adresse an, an die die Übergabe geschickt wurde.', lastAdmin: 'Vor dem Löschen muss ein weiterer Platform Admin ernannt werden.', cancelledTournamentNote: 'Annullierte Turniere brauchen keine Übergabe. Ihre Daten werden drei Monate nach der Annullierung gelöscht.', signInRequired: 'Melde dich an, um die Rollenübergabe anzunehmen.', acceptancePrompt: 'Du wurdest gebeten, eine aktive Event-Rolle zu übernehmen. Prüfe, dass du mit der passenden E-Mail angemeldet bist, bevor du bestätigst.'
    },
    profile: { title: 'Profil', subtitle: 'Deine Kontaktdaten und Kontoeinstellungen.', name: 'Name', email: 'E-Mail-Adresse', phone: 'Telefonnummer', defaultClub: 'Standardverein', notProvided: 'Nicht angegeben', deleteAccount: 'Konto löschen', signInRequired: 'Melde dich an, um dein Profil anzusehen.' },
    organizer: {
      authTitle: 'Organisator-Login',
      authSubtitle: 'Selbstständige Anlass-Erstellung mit Passwortschutz zum Schutz privater Junioren-Spielerlisten.',
      signInTab: 'Anmelden',
      signUpTab: 'Neues Konto erstellen',
      nameLabel: 'Name / Verein',
      emailLabel: 'E-Mail',
      passwordLabel: 'Passwort',
      signInBtn: 'Anmelden',
      signUpBtn: 'Konto erstellen',
      fillDemoBtn: 'Demo-Organisator ausfüllen',
      demoHint: 'Demo-Konto: ok@scmuenchenbuchsee.ch · Passwort: pitcheetah2027',
      invalidLogin: 'E-Mail oder Passwort ungültig.',
      emailExists: 'Für diese E-Mail existiert bereits ein Konto.',
      signOut: 'Abmelden',
      dashboardEyebrow: 'Organisator-Bereich',
      dashboardTitle: 'Meine Anlässe',
      createEventBtn: '+ Neuen Anlass erstellen',
      privateBadge: 'PRIVAT (ENTWURF)',
      publishedBadge: 'VERÖFFENTLICHT',
      openWorkspace: 'Verwalten',
      tournamentsCount: 'Turniere',
      wizardTitle: 'Neuen Anlass erstellen',
      wizardStep1: '1. Anlass-Daten',
      wizardStep2: '2. Erstes Turnier',
      wizardStep3: '3. Konto / Login',
      eventName: 'Anlass-Name (z.B. 30. Buchsicup 2027)',
      clubName: 'Veranstaltender Verein',
      regionalAssociation: 'SFV-Regionalverband',
      regionalAssociationPlaceholder: '— Regionalverband wählen —',
      venue: 'Ort / Halle / Sportplatz',
      contactEmail: 'Kontakt-E-Mail OK',
      eventDescription: 'Beschreibung des Anlasses (optional)',
      eventDescriptionPlaceholder:
        'z. B. Informationen zu Halle/Unterlage, Festwirtschaft, Parkplätzen, Anreise oder Turnier-Highlights…',
      saveEventDescription: 'Beschreibung speichern',
      startDate: 'Startdatum',
      endDate: 'Enddatum',
      tournamentDaysLabel: 'Turniertage',
      tournamentDaysHint: 'Definiere einzelne Turniertage (z. B. ein Wochenende oder mehrere nicht zusammenhängende Wochenenden).',
      addDayInputLabel: 'Weiteren Turniertag hinzufügen',
      addDayBtn: '+ Tag hinzufügen',
      addNextDayBtn: '+ Folgetag',
      addNextWeekBtn: '+ Nächste Woche',
      addNextWeekendBtn: '+ Nächstes Wochenende',
      removeDayAria: 'Turniertag entfernen',
      dayHasTournamentsHint: 'Auf diesem Tag sind bereits Turniere eingeplant.',
      atLeastOneDayHint: 'Mindestens ein Turniertag ist erforderlich.',
      dateUnscheduledOption: '— Offen (im Tagesplaner festlegen) —',
      demoAccountsHeading: 'Weitere Demo-Organisatoren (zum Testen anklicken)',
      dayStartTime: 'Tagesbeginn (ab)',
      dayEndTime: 'Tagesende (bis)',
      privateNote: 'Neue Anlässe starten immer PRIVAT und sind für andere erst sichtbar, wenn du sie veröffentlichst.',
      nextStep: 'Weiter',
      prevStep: 'Zurück',
      createPrivateEvent: 'Privaten Anlass erstellen',
      addTournamentTitle: 'Turnier hinzufügen',
      customName: 'Turniername (optional)',
      sfvCategory: 'Offizielle SFV-Kategorie',
      strengthLevel: 'Stärkeklasse',
      date: 'Datum',
      startTime: 'Startzeit',
      maxTeams: 'Anzahl Teams',
      groupCount: 'Anzahl Gruppen',
      fieldCount: 'Anzahl Felder',
      playersOnPitch: 'Spielform (z.B. 5 vs. 5)',
      maxSquadSize: 'Max. Kadergrösse',
      entryFeeDisplay: 'Turniereinsatz (CHF)',
      withReferee: 'Spiel mit Schiedsrichter',
      playingMode: 'Spielmodus',
      includeLowerPlacement: 'Platzierungsspiele für ausgeschiedene Teams (5./6., 7./8. Platz)',
      playTimeMinutes: 'Spielzeit (Min.)',
      pauseMinutes: 'Pause (Min.)',
      rulePreset: 'Regel-Vorlage (Turnierreglement)',
      showScoresPublicly: 'Resultate & Rangliste öffentlich anzeigen',
      playerListPolicyLabel: 'Spielerliste',
      playerListMandatory: 'Obligatorisch (muss vom Trainer erfasst werden)',
      playerListNone: 'Keine Spielerliste (kann nicht eingegeben werden)',
      noPlayerListNotice: 'Für dieses Turnier wird keine Spielerliste verlangt — Trainer können keine Spieler erfassen.',
      overlapWarning: 'Achtung: Zeitliche Überschneidung mit einem anderen Turnier am gleichen Tag (parallele Turniere sind in v1 nicht vorgesehen).',
      saveTournament: 'Turnier speichern',
      addTournamentBtn: '+ Turnier hinzufügen',
      loadingEvent: 'Anlass wird geladen…',
      missingEvent: 'Anlass nicht gefunden',
      loadingActivities: 'Ereignisse werden geladen…',
      pendingInvitesTitle: 'Ausstehende Einladungen',
      invitedStatus: 'Eingeladen',
      revokeInvite: 'Widerrufen',
      inviteFailed: 'Einladung konnte nicht gesendet werden.',
      newDeskPassword: 'Neues Turniertisch-Passwort (bitte notieren)',
      deskPasswordLabel: 'Passwort',
      deskPasswordHint: 'Generiere ein neues Passwort, um es hier anzuzeigen.',
      publishFailed: 'Anlass konnte nicht veröffentlicht werden.',
      actionFailed: 'Aktion fehlgeschlagen.',
      unverifiedContact: 'Kontakt-E-Mail unbestätigt',
      verifyBeforePublish: 'Bitte bestätige vor der Veröffentlichung die Kontakt-E-Mail des Anlasses.',
      contactWarning: 'Kontakt-E-Mail des Anlasses noch nicht bestätigt',
      contactSent: 'Bestätigungs-E-Mail wurde gesendet.',
      enterContactCode: 'Code eingeben',
      resendContactCode: 'Bestätigungs-E-Mail erneut senden',
      wsTabOverview: 'Übersicht & Turniere',
      wsTabRegistrations: 'Anmeldungen',
      eventRegistrationsSubtitle: 'Anmeldungen aus allen Turnieren prüfen und ausstehende Teams gesammelt bestätigen.',
      eventRegistrationsLoading: 'Anmeldungen werden geladen…',
      eventRegistrationsEmpty: 'Für diesen Anlass gibt es noch keine Anmeldungen.',
      selectAllPending: 'Alle ausstehenden auswählen',
      clearSelection: 'Auswahl aufheben',
      confirmSelected: 'Ausgewählte bestätigen',
      confirmingSelected: 'Bestätigungen werden verarbeitet…',
      batchConfirmSuccess: '{count} Team(s) bestätigt und benachrichtigt.',
      batchConfirmRejected: '{count} Team(s) konnten nicht bestätigt werden.',
      selectedCount: '{count} ausgewählt',
      wsTabPlanner: 'Tagesplaner',
      wsTabActivity: 'Ereignisliste',
      wsTabRegulations: 'Anlass-Reglement',
      wsTabSettings: 'Einstellungen & Zugänge',
      publishEventBtn: 'Anlass veröffentlichen',
      cancelledBadge: 'ABGESAGT',
      cancelEventBtn: 'Anlass absagen',
      cancelEventModalTitle: 'Anlass definitiv absagen?',
      cancelEventModalDesc: 'Alle offenen und laufenden Turniere dieses Anlasses werden abgesagt, {teams} aktive Team-Anmeldung(en) werden annulliert und per E-Mail informiert. Für {refunds} bereits bezahlte(s) Team(s) wird eine Rückerstattung vorgemerkt.',
      cancelTournamentBtn: 'Turnier absagen',
      cancelTournamentModalTitle: 'Turnier definitiv absagen?',
      cancelTournamentModalDesc: 'Alle {teams} aktiven Team-Anmeldungen werden annulliert und per E-Mail informiert. Für {refunds} bereits bezahlte(s) Team(s) wird eine Rückerstattung vorgemerkt.',
      cancellationReasonLabel: 'Absagegrund (optional, wird Teams & öffentlich angezeigt)',
      confirmCancelAction: 'Definitiv absagen',
      refundOpenBadge: 'Rückzahlung offen',
      refundDoneBadge: 'Rückzahlung erledigt',
      markRefundDoneBtn: 'Rückzahlung erledigt',
      publishModalTitle: 'Anlass jetzt veröffentlichen',
      editRegistrationWindowTitle: 'Anmeldefrist bearbeiten',
      publishNowOption: 'Anmeldung sofort öffnen',
      publishScheduledOption: 'Anmeldung später öffnen',
      publishDateLabel: 'Datum',
      publishTimeLabel: 'Uhrzeit (Ortszeit)',
      publishCloseDateLabel: 'Anmeldefrist · Datum',
      publishCloseTimeLabel: 'Anmeldefrist · Uhrzeit (Ortszeit)',
      confirmPublish: 'Anlass jetzt veröffentlichen',
      regOpensLabel: 'Anmeldung ab',
      regClosesLabel: 'Anmeldung bis',
      editRegistrationWindowBtn: 'Anmeldefrist bearbeiten',
      saveRegistrationWindowBtn: 'Anmeldefrist speichern',
      deadlineMustFollowOpening: 'Die Anmeldefrist muss nach dem Anmeldestart liegen.',
      openingTimeLocked: 'Der Anmeldestart kann nach seiner Öffnung nicht mehr geändert werden.',
      coOrganizersHeading: 'Co-Organisatoren (gleichberechtigt)',
      inviteEmailLabel: 'E-Mail einladen',
      inviteBtn: 'Einladen',
      removeBtn: 'Entfernen',
      sharedDeskHeading: 'Shared Desk Login (Club-Laptop)',
      eventCode: 'Anlass-Code',
      deskPassword: 'Desk-Passwort',
      rotatePasswordBtn: 'Neues Passwort generieren',
      emailLogHeading: 'Ausgelöste E-Mails (Prototyp-Vorschau)',
      activityLog: {
        heading: 'Ereignisliste',
        subtitle: 'Chronologisches Protokoll aller Anmeldungen, Annullationen, Bestätigungen und Statusänderungen dieses Anlasses.',
        filterAll: 'Alle',
        filterRegistrations: 'Anmeldungen & Zahlungen',
        filterCancellations: 'Annullationen & Rückzahlungen',
        filterOperations: 'Betrieb & Versand',
        emailSentPrefix: 'E-Mail an',
        openLinkBtn: 'Öffnen →',
        emptyTitle: 'Noch keine Ereignisse',
        emptyDesc: 'Sobald Anmeldungen eingehen, Bestätigungen verschickt oder Änderungen vorgenommen werden, erscheinen sie hier.',
        types: {
          REGISTRATION_RECEIVED: 'Anmeldung eingegangen',
          REGISTRATION_WAITLISTED: 'Auf Warteliste gesetzt',
          CONFIRMATION_SENT: 'Bestätigung verschickt',
          PAYMENT_RECORDED: 'Zahlung verbucht',
          CANCELLATION_RECEIVED: 'Annullation eingegangen',
          REFUND_PROCESSED: 'Rückzahlung erledigt',
          PLAYER_LIST_UPDATED: 'Spielerliste aktualisiert',
          COACH_UPDATED: 'Teamverantwortliche/r geändert',
          SCHEDULE_PUBLISHED: 'Spielplan veröffentlicht',
          EVENT_PUBLISHED: 'Anlass veröffentlicht',
          EVENT_REGISTRATION_WINDOW_UPDATED: 'Anmeldefrist angepasst',
          EVENT_UNPUBLISHED: 'Anlass auf Privat gesetzt',
          EVENT_CANCELLED: 'Anlass abgesagt',
          TOURNAMENT_CANCELLED: 'Turnier abgesagt',
          CO_ORGANIZER_INVITED: 'Co-Organisator eingeladen',
          NO_SHOW_RECORDED: 'No-Show / Forfait erfasst',
          PLAYER_LISTS_PURGED: 'Spielerlisten gelöscht',
        },
      },
      saveEventRegs: 'Anlass-Reglement speichern',
      manageTournament: 'Turnier verwalten',
      duplicateTournamentBtn: 'Duplizieren',
      loadingTournament: 'Turnier wird geladen…',
      missingTournament: 'Turnier nicht gefunden',
      loadingRegistrations: 'Anmeldungen werden geladen…',
      saveChangeError: 'Änderung konnte nicht gespeichert werden.',
      tTabRegistrations: 'Anmeldungen',
      tTabPlayers: 'Spielerlisten',
      tTabSchedule: 'Gruppen & Spielplan',
      tTabRulesMatchday: 'Regeln & Matchday',
      addTeamManualBtn: '+ Team manuell hinzufügen',
      confirmBtn: 'Bestätigen',
      markPaidBtn: 'Als bezahlt markieren',
      waitlistBtn: 'Warteliste',
      promoteBtn: 'Nachrücken',
      cancelBtn: 'Annullieren',
      capacityFullWarning: 'Turnier ist voll ({confirmed}/{max} bestätigt). Um ein weiteres Team zu bestätigen, verschiebe zuerst ein bestätigtes Team auf die Warteliste oder annulliere es.',
      playersPrivacyHeading: 'Private Spielerlisten & SFV-Alterskontrolle',
      purgeNotice: 'Automatische Löschung aller Spielerlisten am',
      purgeNowBtn: 'Alle Spielerlisten jetzt endgültig löschen',
      purgeConfirm: 'Alle privaten Spielerlisten dieses Anlasses wurden unwiderruflich gelöscht.',
      purgedDone: 'Spielerlisten gelöscht am',
      ageOk: 'SFV OK',
      ageReview: 'Jahrgang prüfen',
      autoGenerateBtn: 'Gruppen & Spielplan automatisch erstellen',
      publishScheduleBtn: 'Spielplan veröffentlichen',
      schedulePublishedBadge: 'SPIELPLAN VERÖFFENTLICHT',
      moveToGroupLabel: 'Gruppe',
      sameClubWarning: 'Mehrere Teams desselben Vereins in dieser Gruppe',
      groupBoardHeading: 'Gruppeneinteilung (Drag & Drop)',
      groupBoardHint: 'Ziehe Teams in eine Gruppe, verschiebe sie innerhalb der Gruppe hoch/runter oder ziehe ein Team direkt auf ein anderes zum Tauschen.',
      unassignedTeamsHeading: 'Noch nicht zugewiesene Teams',
      dropTeamHere: 'Team hierher ziehen',
      unassignedOption: 'Nicht zugewiesen',
      swapBadge: '⇄ Tauschen',
      unassignDropHint: 'Hier ablegen, um Team aus der Gruppe zu entfernen',
      shareLinksHeading: 'Links & QR-Code',
      publicLinkLabel: 'Öffentlicher Live-Link (Eltern & Trainer)',
      tvLinkLabel: 'Fixe Hallen-TV URL (nur Organisator)',
      copyLink: 'Kopieren',
      copied: 'Kopiert!',
      printQr: 'QR-Code drucken',
      needAtLeastTwoTeams: 'Mindestens 2 bestätigte Teams erforderlich.',
      tieResolverTitle: 'Unauflösbare Punkt-/Torgleichheit manuell klären',
      tieResolverDesc: 'Lege die endgültige Reihenfolge fest (z.B. nach Penaltyschiessen oder Losentscheid), um die Finalrunde freizuschalten.',
      moveUp: 'Hoch',
      moveDown: 'Runter',
      confirmOrderBtn: 'Reihenfolge bestätigen',
      forfeitHeading: 'Nichterscheinen / Forfait (gemäss Reglement)',
      forfeitDesc: 'Wendet automatisch das im Turnierreglement festgelegte Forfait-Resultat an:',
      selectNoShowTeam: 'Team auswählen',
      markNoShowBtn: 'Als Nicht-Erscheinen werten (Forfait)',
      overrideHeading: 'Organisator-Resultatkorrektur (inkl. vergangene Runden)',
      overrideDesc: 'Im Gegensatz zum Scorekeeper darf der Organisator auch Resultate abgeschlossener Runden korrigieren oder Einzelspiele Forfait werten.',
      saveOverride: 'Speichern',
      forfeitHome: 'Forfait Heim',
      forfeitAway: 'Forfait Gast',
      editFormatHeading: 'Turnierformat anpassen (solange nicht veröffentlicht)',
      schedulePreviewBadge: 'VORSCHAU (PLATZHALTER)',
      schedulePreviewNote: 'Vorschau-Spielplan mit Platzhaltern (Team 1 – Team N) bis alle Teams bestätigt und zugeteilt sind.',
      groupsPreviewHeading: 'Gruppen-Einteilung',
      knockoutTableauHeading: 'K.-o.-Tableau',
      placementTableauHeading: 'Platzierungs-Tableau',
      directPlacementHeading: 'Platzierungsspiele',
      estimatedEndLabel: 'Geschätztes Turnierende',
      timeGuidelines: {
        overviewWarningBanner:
          'Hinweis: Mindestens ein Turnier erfüllt die Richtwerte nicht (mind. 50 Min. Spielzeit pro Team / max. 3h Präsenzzeit).',
        minPlayTimeShortBadge: 'Min. Spielzeit: {min} Min. (< 50 Min.)',
        maxPresenceLongBadge: 'Präsenzzeit: {presence} (> 3h)',
        summaryStats: 'Min. {min} Min. Spielzeit/Team · Präsenz {presence}',
      },
      modes: {
        GROUP_ONLY: 'Nur Gruppenphase',
        GROUP_AND_PLACEMENT: 'Gruppenphase + Direkte Platzierungsspiele (1A–1B, 2A–2B…)',
        GROUP_AND_KNOCKOUT: 'Gruppenphase + K.-o.-Runde (ohne Platzierungsspiele)',
        GROUP_AND_KNOCKOUT_PLACEMENT: 'Gruppenphase + K.-o.-Runde mit Platzierungsspielen (Platz 3, 5, 7)',
      },
      wizard: {
        stepOf: 'Schritt {current} von {total}',
        stepLabels: {
          event: 'Anlass-Daten',
          category: 'SFV-Kategorie',
          strengthLevel: 'Stärkeklasse',
          name: 'Turniername',
          datetime: 'Datum & Startzeit',
          teams: 'Anzahl Teams',
          groups: 'Anzahl Gruppen',
          fields: 'Anzahl Felder',
          mode: 'Spielmodus',
          playTime: 'Spielzeit',
          pause: 'Pause',
          rules: 'Regelwerk',
          format: 'Spielformat & Kader',
          scores: 'Resultate',
          playerList: 'Spielerliste',
          review: 'Spielplan prüfen',
          tournaments: 'Turniere',
          planner: 'Tagesplaner',
          account: 'Konto / Login',
        },
        qEventTitle: 'Wie heisst dein Anlass & wann findet er statt?',
        qEventSubtitle: 'Ein Anlass bündelt alle Kategorien eines Turnierwochenendes. Er startet privat.',
        qCategoryTitle: 'Welche SFV-Kategorie spielt?',
        qCategorySubtitle: 'Anhand der SFV-Kategorie werden die erlaubten Jahrgänge für die Spielerliste automatisch bestimmt.',
        qStrengthTitle: 'Welche Stärkeklasse(n) spielen?',
        qStrengthSubtitle: 'Mehrfachauswahl möglich (z. B. 1. & 2. Stärkeklasse) – oder «offen» für gemischte Niveaus.',
        qNameTitle: 'Turniername bestätigen oder anpassen',
        qNameSubtitle: 'Der Name wurde passend zu Kategorie & Stärkeklasse vorbelegt – bestätige ihn oder passe ihn an.',
        qDatetimeTitle: 'Wann startet das Turnier?',
        qDatetimeSubtitle: 'Wähle Datum und Anpfiffzeit innerhalb deines Anlasses.',
        categoryGroupJunioren: 'Junioren (Knaben / gemischt)',
        categoryGroupJuniorinnen: 'Juniorinnen (FF)',
        allowedBirthYearsLabel: 'Erlaubte Jahrgänge',
        andYounger: 'und jünger',
        birthYearShortPrefix: 'Jg.',
        ageInvalidWarning: 'Ungültiger Jahrgang',
        ageYoungerPlayingUp: 'Jünger (Hochspielen OK)',
        birthYearWarningBanner: 'Achtung: Mindestens ein Spieler hat einen ungültigen Jahrgang für diese SFV-Kategorie.',
        qTeamsTitle: 'Wie viele Teams nehmen teil?',
        qTeamsSubtitle: 'Wähle die Anzahl teilnehmender Teams für dieses Turnier.',
        qGroupsTitle: 'In wie vielen Gruppen wird gespielt?',
        qGroupsSubtitle: 'Die Teams werden gleichmässig auf die gewählten Gruppen verteilt.',
        qFieldsTitle: 'Auf wie vielen Feldern wird gespielt?',
        qFieldsSubtitle: 'Alle Felder werden automatisch nummeriert (Feld 1…N).',
        qModeTitle: 'Nach welchem Modus wird gespielt?',
        qModeSubtitle: 'Es werden nur Modi angezeigt, die zu deiner gewählten Gruppenanzahl passen.',
        qPlayTimeTitle: 'Wie lange dauert ein Spiel?',
        qPlayTimeSubtitle: 'Einheitliche Spielzeit für alle Partien dieses Turniers.',
        qPauseTitle: 'Wie viel Pause zwischen den Spielen?',
        qPauseSubtitle: 'Zeit zum Seitenwechsel zwischen zwei Runden. Das Turnierende wird live berechnet.',
        qRulesTitle: 'Indoor oder Outdoor – welches Regelwerk gilt?',
        qRulesSubtitle: 'Outdoor-Turniere richten sich generell nach den SFV-Ausführungsbestimmungen 2026/27.',
        qFormatTitle: 'In welchem Spielformat wird gespielt?',
        qFormatSubtitle: 'Wähle die Spielerzahl pro Feld, maximale Kadergrösse und Schiedsrichter-Modus.',
        qScoresTitle: 'Sollen Resultate & Rangliste öffentlich sichtbar sein?',
        qScoresSubtitle: 'Lässt sich jederzeit im Organisator-Bereich umstellen.',
        qPlayerListTitle: 'Brauchst du eine Spielerliste von den Teams?',
        qPlayerListSubtitle: 'Spielerlisten bleiben privat für das OK. Sämtliche Turnierdaten werden drei Monate nach Anlassende automatisch gelöscht.',
        qReviewTitle: 'Passt dein Turnierplan so?',
        qReviewSubtitle: 'Prüfe die Zusammenfassung und den automatisch berechneten Vorschau-Spielplan (Team 1 – Team N).',
        customNumberLabel: 'Eigene Anzahl',
        teamsPerGroupHint: 'Verteilung',
        matchesSummaryHint: 'Live-Berechnung',
        modeDescriptions: {
          GROUP_ONLY: 'Jeder gegen jeden in der Gruppe. Rangliste direkt nach der Gruppenphase.',
          GROUP_AND_PLACEMENT: '1. Gruppe A vs. 1. Gruppe B, 2. vs. 2., 3. vs. 3. – jedes Team spielt ein Finalspiel.',
          GROUP_AND_KNOCKOUT: 'Gruppenphase mit anschliessenden Halbfinals/Viertelfinals und Final.',
          GROUP_AND_KNOCKOUT_PLACEMENT: 'K.-o.-Runde inkl. Verlierer-Spiele (z.B. Verlierer HF1–HF2, VF1–VF4, Platz 5 & 7).',
        },
        presetDescriptions: {
          SFV_INDOOR_FUTSAL: 'Direkte Freistösse (ausser Rückpass), Hallendecke → indirekt Mittellinie, Futsal-Ball.',
          SFV_INDOOR_HALL: 'Indirekte Freistösse, Hallendecke → indirekt Mittellinie, Einkick.',
          SFV_OUTDOOR: 'Generell gemäss SFV Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27.',
          KINDERFUSSBALL: 'Altersgerechte Kinderfussball-Regeln, Einkick/Eindribbeln, ohne Abseits.',
        },
        scoresPublicTitle: 'Resultate & Rangliste anzeigen',
        scoresPublicDesc: 'Zuschauer, Eltern und TV-Ansicht sehen alle Resultate und Tabellen live.',
        scoresHiddenTitle: 'Resultate verbergen',
        scoresHiddenDesc: 'Öffentlich und auf dem TV wird nur der Spielplan gezeigt – ohne Tore und Rangliste.',
        playerListMandatoryTitle: 'Spielerliste obligatorisch',
        playerListMandatoryDesc: 'Trainer erfassen Namen, Jahrgang & Rückennummer privat; Speaker sieht Namen.',
        playerListNoneTitle: 'Keine Spielerliste verlangen',
        playerListNoneDesc: 'Für dieses Turnier werden keine Spielerdaten erfasst.',
        withRefereeTitle: 'Mit Schiedsrichter',
        withoutRefereeTitle: 'Ohne Schiedsrichter (Fairplay)',
        reviewEditBtn: 'Ändern',
        matchesCountUnit: 'Spiele',
        teamsCountUnit: 'Teams',
        fieldsCountUnit: 'Felder',
        groupsCountUnit: 'Gruppen',
        totalDurationLabel: 'Turnierdauer',
        startTimeOpenBadge: 'Startzeit offen',
        startTimeOpenHint: 'Die Startzeit bleibt vorerst offen und wird nachher im Tagesplaner per Drag & Drop festgelegt.',
        addToEventBtn: 'Turnier hinzufügen',
        saveChangesBtn: 'Änderungen übernehmen',
        addAnotherTournamentBtn: '+ Weiteres Turnier hinzufügen',
        continueToPlannerBtn: 'Weiter zum Tagesplaner →',
        qTournamentsTitle: 'Deine Turniere für diesen Anlass',
        qTournamentsSubtitle: 'Füge beliebig viele Kategorien hinzu. Im nächsten Schritt verteilst du alle Turniere per Drag & Drop auf die Tage.',
        qPlannerTitle: 'Turniere auf die Tage verteilen',
        qPlannerSubtitle: 'Ziehe jedes Turnier auf ein freies Zeitfenster. Die Höhe entspricht der berechneten Turnierdauer. Passt etwas nicht, kannst du jedes Turnier direkt bearbeiten.',
        removeTournamentBtn: 'Entfernen',
        editingTournamentBanner: 'Turnier bearbeiten',
        saveAndAddAnotherBtn: 'Speichern & weiteres Turnier',
        saveAndOpenPlannerBtn: 'Speichern & zum Tagesplaner →',
        tournamentSavedBanner: 'Gespeichert! Bisher {count} Turnier(e) in diesem Anlass – konfiguriere jetzt das nächste.',
        emptyTournamentsTitle: 'Noch keine Turniere erstellt',
        emptyTournamentsDesc: 'Erstelle jetzt deine Kategorien (die Startzeit bleibt zunächst offen) und verteile sie danach per Drag & Drop im Tagesplaner auf die Tage.',
        addFirstTournamentBtn: '+ Erstes Turnier erstellen',
        unscheduledBanner: '{count} Turnier(e) haben noch keine Startzeit – jetzt im Tagesplaner per Drag & Drop auf die Tage verteilen.',
        openPlannerBtn: 'Zum Tagesplaner →',
        templateCardTitle: 'Bestehendes Turnier als Vorlage übernehmen',
        templateCardSubtitle: 'Übernimmt alle Einstellungen (Teams, Gruppen, Felder, Spielzeit, Modus, Regelwerk) – du passt nur noch z. B. Kategorie oder Stärkeklasse an.',
        templateSelectLabel: 'Vorlage wählen',
        applyTemplateBtn: 'Vorlage übernehmen',
        templateAppliedBanner: 'Vorlage übernommen: «{name}». Alle Eigenschaften können unten direkt angepasst werden.',
        resetTemplateBtn: 'Leer neu starten',
        backToReviewBtn: 'Zurück zur Übersicht',
        defaultBadge: 'Standard',
        defaultsReviewHint: 'Alle Eigenschaften (inkl. vordefinierter Defaults wie Felder, Pause 2 Min., Kader, Schiedsrichter & Resultate) lassen sich hier direkt anpassen.',
        templateConfirmStepLabel: 'Vorlage bestätigen',
        templateConfirmTitle: 'Stärkeklasse & Turniername bestätigen',
        templateConfirmSubtitle: 'Die übrigen Einstellungen wurden aus «{name}» übernommen. Prüfe Stärkeklasse und Name, bevor du zur Übersicht weitergehst.',
        confirmTemplateBtn: 'Bestätigen & zur Übersicht →',
      },
      planner: {
        unscheduledHeading: 'Noch nicht eingeplant',
        unscheduledEmpty: 'Alle Turniere sind auf den Tagen eingeplant.',
        dragHint: 'Per Drag & Drop auf einen Tag ziehen (oder unten Tag wählen). Zurückziehen hebt die Zuteilung auf.',
        timeLabel: 'Zeit',
        groupsShort: 'Gr.',
        fieldsShort: 'F.',
        dailyWindowLabel: 'Verfügbares Zeitfenster pro Tag',
        scheduledCount: '{scheduled} von {total} eingeplant',
        freeTimeLabel: 'Frei: {time}',
        overflowBadge: 'Passt nicht in den Tag',
        overlapBadge: 'Überschneidung',
        fitWarningBanner: 'Mindestens ein Turnier passt nicht ins Zeitfenster oder überschneidet sich. Bearbeite Anzahl Teams, Spielzeit oder Modus – oder verschiebe es auf einen anderen Tag.',
        allFitBanner: 'Alle eingeplanten Turniere passen konfliktfrei in die verfügbaren Zeitfenster.',
        placeOnDayLabel: 'Auf Tag legen',
        unscheduleBtn: 'Entfernen',
        editBtn: 'Bearbeiten',
        lockedBadge: 'Veröffentlicht',
        editModalTitle: 'Turnier anpassen',
        durationChangeLabel: 'Berechnete Dauer',
        saveEditBtn: 'Änderungen übernehmen',
        dropHereHint: 'Hier ablegen',
        earlierBtn: '−15 Min.',
        laterBtn: '+15 Min.',
      },
    },
  },
  fr: {
    navOrganizer: 'Organisateur',
    navMyRegistrations: 'Mes inscriptions',
    loadingDirectory: 'Chargement des tournois…',
    directoryLoadError: 'Impossible de charger les tournois.',
    registerTeam: 'inscrire',
    registrationOpensAt: 'Inscriptions dès le',
    registration: {
      eyebrow: 'Inscription',
      title: 'Inscrire une équipe',
      subtitle: 'Inscrivez une ou plusieurs équipes avec votre compte Pitcheetah. Vous pourrez saisir la liste des joueurs plus tard dans votre espace entraîneur.',
      selectTeamsHeading: '2. Équipes & responsables d’équipe',
      addAnotherTeam: '+ Ajouter une équipe',
      removeTeam: 'Retirer',
      tournamentLabel: 'Tournoi / Catégorie',
      clubNameLabel: 'Club',
      teamNameLabel: 'Complément d’équipe (optionnel)',
      teamNamePlaceholder: 'ex. orange, noir, a',
      fullTeamNameLabel: 'Nom complet de l’équipe',
      trainerSectionHeading: '1. Vos coordonnées (responsable par défaut)',
      trainerNameLabel: 'Nom complet',
      trainerEmailLabel: 'E-mail',
      trainerPhoneLabel: 'Numéro de téléphone',
      sameResponsibleLabel: 'La personne qui inscrit est responsable (entraîneur) de cette équipe',
      teamResponsibleHeading: 'Responsable d’équipe (entraîneur)',
      teamResponsibleNameLabel: 'Nom du responsable',
      teamResponsibleEmailLabel: 'E-mail du responsable',
      teamResponsiblePhoneLabel: 'Téléphone du responsable',
      registeredByLabel: 'Inscrit par',
      optionalAccountLabel: 'Associer aussi à un compte réutilisable (optionnel)',
      optionalAccountDesc: 'Aucun compte requis — un lien privé vous est envoyé par e-mail.',
      submitButton: 'Envoyer l’inscription',
      waitlistWarning: 'Ce tournoi est complet — inscription automatique sur liste d’attente.',
      noOpenTournaments: 'Aucun tournoi de cet événement n’est ouvert aux inscriptions.',
      lockedNotice: 'Les inscriptions ouvrent le',
      closedNotice: 'Le délai d’inscription est échu depuis le',
      closedWithoutDeadline: 'Les inscriptions sont fermées, car aucun délai n’est défini.',
      accountRequired: 'Compte Pitcheetah requis',
      accountHint: 'Pour inscrire une équipe, créez un compte Pitcheetah gratuit et vérifiez votre adresse e-mail. Vous pourrez gérer vos listes de joueurs et télécharger vos reçus.',
      signInOrCreate: 'Se connecter ou créer un compte',
      verifyTitle: 'Adresse e-mail non vérifiée',
      verifyHint: 'Avant d’inscrire des équipes, confirmez votre adresse e-mail ({email}) via le lien reçu.',
      coachVerificationSent: 'Un e-mail de vérification a été envoyé aux entraîneurs dont l’adresse diffère de la vôtre.',
      submitFailed: 'Impossible d’envoyer l’inscription.',
      incomplete: 'Vérifiez les coordonnées et indiquez un club et un tournoi ouvert pour chaque équipe.',
      sending: 'Envoi en cours…',
      teamNumber: 'Équipe n° {number}',
      confirmedTitle: 'Inscription reçue',
      confirmedEmailHint: 'Une confirmation d’inscription a été envoyée à :',
      openManagePortal: 'Ouvrir mon portail & liste des joueurs',
    },
    trainerPortal: {
      eyebrow: 'Espace entraîneur',
      title: 'Mes inscriptions & effectif',
      invalidToken: 'Lien de gestion invalide.',
      teamSwitcherLabel: 'Sélectionner l’équipe',
      statusLabel: 'Statut',
      teamResponsibleHeading: 'Responsable d’équipe (entraîneur)',
      teamResponsibleHint: 'Chaque équipe doit avoir un responsable joignable par e-mail et téléphone (modifiable jusqu’au coup d’envoi).',
      saveResponsibleBtn: 'Enregistrer le responsable',
      responsibleSavedFeedback: 'Responsable enregistré',
      editResponsibleBtn: 'Modifier l’entraîneur',
      cancelRegistrationBtn: 'Annuler l’inscription',
      cancelModalTitle: 'Annuler l’inscription ?',
      cancelModalBody: 'Voulez-vous vraiment annuler cette inscription ?',
      cancelPolicyCheckbox: 'J’ai lu et j’accepte les conditions d’annulation (l’organisateur sera informé immédiatement par e-mail).',
      cancelPaidRefundHint: 'Remarque : la finance d’inscription ayant déjà été payée, un éventuel remboursement sera traité par l’organisateur selon les conditions d’annulation.',
      tournamentCancelledBanner: 'Ce tournoi a été annulé par l’organisateur.',
      cancelLockedNotice: 'Votre participation est déjà confirmée ou payée. Une annulation n’est possible que directement auprès de l’organisateur (voir conditions d’annulation dans le règlement) :',
      loadingWorkspace: 'Chargement de l’espace entraîneur…',
      loadingRegistration: 'Chargement de l’inscription…',
      missingRegistration: 'Inscription introuvable ou accès refusé.',
      verificationRequired: 'Vérification de l’adresse e-mail requise',
      verifyAccount: 'Confirmez votre adresse e-mail ({email}) pour gérer vos équipes, vos effectifs et vos inscriptions.',
      minimumPassword: 'Le mot de passe doit contenir au moins 8 caractères.',
      passwordHint: '8 caractères minimum',
      forgotPassword: 'Mot de passe oublié ?',
      coachSaveFailed: 'Impossible d’enregistrer les coordonnées de l’entraîneur.',
      playersSaveFailed: 'Impossible d’enregistrer la liste des joueurs.',
      unverifiedCoach: 'Adresse e-mail non vérifiée',
      verifyCoach: 'L’adresse e-mail de l’entraîneur ({email}) n’a pas encore été vérifiée.',
      playerListHeading: 'Liste des joueurs (obligatoire)',
      playerListAfterConfirmation: 'La liste des joueurs sera disponible après confirmation de l’inscription.',
      cancelRegistration: 'Annuler l’inscription',
      cancelPolicy: 'Les inscriptions en attente ou sur liste d’attente sont annulables sans frais. Pour les équipes confirmées ou ayant payé, l’annulation est gratuite au moins 30 jours avant le tournoi. Les frais sont de 50 % du prix d’inscription de 29 à 7 jours avant le tournoi et de 100 % dès 6 jours avant le tournoi jusqu’au coup d’envoi.',
      cancelAccept: 'J’accepte les conditions d’annulation du règlement du tournoi.',
      cancelCharge: 'Frais d’annulation',
      cancelSuccess: 'Inscription annulée',
      playerListMissingWarning: 'Une liste des joueurs est obligatoire pour ce tournoi. Veuillez la saisir avant le début.',
      privacyBanner: 'Confidentialité : les données des joueurs sont strictement privées pour l’organisateur. Toutes les données du tournoi sont supprimées automatiquement trois mois après la fin de l’événement.',
      squadCount: 'joueurs enregistrés',
      squadOverLimit: 'Attention : effectif maximal dépassé.',
      addPlayer: '+ Ajouter un joueur',
      savePlayers: 'Enregistrer la liste',
      savedFeedback: 'Liste enregistrée',
      lockedAfterKickoff: 'Le tournoi a commencé — contactez l’organisateur pour toute modification.',
      firstName: 'Prénom',
      lastName: 'Nom',
      dateOfBirth: 'Date de naissance',
      jerseyNumber: 'N°',
      remove: 'Supprimer',
      magicAccess: {
        eyebrow: 'Accès sans mot de passe — Lien magique',
        requestTitle: 'Retrouver toutes mes inscriptions',
        requestSubtitle: 'Saisis ton adresse e-mail. Nous t’envoyons un lien magique (valable 24h) pour consulter toutes tes équipes sur l’ensemble des événements — sans compte.',
        emailLabel: 'Ton adresse e-mail',
        sendLinkBtn: 'Envoyer le lien magique',
        demoFillBtn: 'Remplir un entraîneur démo',
        sentTitle: 'Lien magique envoyé',
        sentNeutralNotice: 'Si des inscriptions existent pour cette adresse e-mail, nous venons de t’envoyer un lien magique personnel.',
        prototypeOpenLinkBtn: 'Ouvrir le lien magique (aperçu prototype) →',
        requestAnotherBtn: 'Saisir un autre e-mail',
        invalidLinkTitle: 'Lien magique invalide ou expiré',
        invalidLinkDesc: 'Demande un nouveau lien magique pour accéder à tes inscriptions.',
        overviewTitle: 'Mes inscriptions & tournois',
        overviewSubtitle: 'Toutes les équipes sur l’ensemble des événements où ton e-mail figure comme responsable d’équipe ou personne ayant inscrit.',
        noRegistrationsTitle: 'Aucune inscription trouvée',
        noRegistrationsDesc: 'Aucune inscription d’équipe n’est actuellement associée à cette adresse e-mail.',
        roleCoachBadge: 'Responsable d’équipe',
        roleSubmitterBadge: 'Inscrit par toi',
        manageTeamBtn: 'Gérer l’équipe →',
      },
    },
    regStatus: {
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      PAID: 'Payée',
      WAITLISTED: 'Liste d’attente',
      CANCELLED: 'Annulée',
      NO_SHOW: 'Absent',
    },
    platformAdmin: {
      title: 'Administration plateforme', subtitle: 'Gérer les accès pilote et les rôles des utilisateurs.', invitations: 'Invitations pilote', users: 'Utilisateurs', email: 'Adresse e-mail', expiryDays: 'Valable (jours)', sendInvitation: 'Envoyer l’invitation', acceptInvitation: 'Accepter l’invitation pilote', revoke: 'Révoquer', pending: 'En attente', accepted: 'Acceptée', revoked: 'Révoquée', expired: 'Expirée', searchUsers: 'Rechercher des utilisateurs', assignAdmin: 'Nommer administrateur plateforme', platformAdminRole: 'Admin plateforme', eventRoles: 'Rôles par événement', organizerRole: 'Organisateur', trainerRole: 'Entraîneur', trainerAsSubmitter: 'personne ayant inscrit l’équipe', trainerAsCoach: 'e-mail d’entraîneur confirmé', trainerAsBoth: 'personne inscrivante et entraîneur', pilotAccess: 'Peut créer des événements', yes: 'Oui', no: 'Non', loadFailed: 'Impossible de charger les données d’administration.', sent: 'Invitation envoyée.', emptyInvitations: 'Aucune invitation pilote.', emptyUsers: 'Aucun utilisateur trouvé.', expiresAt: 'Expire le', invitedBy: 'Invité par', emailVerification: 'E-mail', verified: 'Confirmé', unverified: 'Non confirmé', accessRequired: 'Accès administrateur plateforme requis.', pilotAccessRequired: 'Une invitation pilote est nécessaire pour créer un événement.', createEventAccess: 'Peut organiser de nouveaux tournois', bootstrapTitle: 'Nommer le premier administrateur avec une tâche de bootstrap protégée par IAM.'
    },
    accountDeletion: {
      title: 'Supprimer le compte', subtitle: 'Transfère d’abord les rôles actifs d’entraîneur et d’organisateur.', requestButton: 'Demander la suppression', cancelRequest: 'Annuler la demande', impactHeading: 'Ces rôles nécessitent un successeur', noHandover: 'Aucun rôle ne doit être transféré pour les tournois actifs. Après confirmation, tu peux supprimer immédiatement ton compte.', activeUntilAccepted: 'Ton compte reste actif et utilisable jusqu’à ce que tous les successeurs aient accepté. Il ne sera pas désactivé ni supprimé avant.', roleOrganizer: 'Organisateur', roleTrainer: 'Entraîneur', successorEmail: 'E-mail du successeur', pending: 'En attente de confirmation', accepted: 'Transfert accepté', emptyPending: 'Aucune demande de suppression en cours.', loadFailed: 'Impossible de charger les informations de suppression.', requestFailed: 'Impossible de créer la demande de suppression.', requestCreated: 'Les successeurs ont été informés. Ton compte reste actif jusqu’à ce que tous les transferts soient acceptés.', acceptButton: 'Accepter le rôle', acceptFailed: 'Impossible de confirmer le transfert du rôle.', acceptedFeedback: 'Transfert du rôle confirmé.', deletionComplete: 'Le compte concerné a été supprimé. Tu restes connecté.', selfDeletionComplete: 'Ton compte a été définitivement supprimé et tu as été déconnecté.', confirmTitle: 'Supprimer définitivement le compte ?', confirmBody: 'Le compte et toutes les équipes enregistrées seront supprimés. Cette action est irréversible.', confirmButton: 'Supprimer le compte', cancelConfirm: 'Retour', replaceButton: 'Enregistrer le successeur', emailMismatch: 'Connecte-toi avec l’adresse e-mail qui a reçu la demande de transfert.', lastAdmin: 'Un autre administrateur plateforme doit être nommé avant la suppression.', cancelledTournamentNote: 'Les tournois annulés ne nécessitent pas de transfert. Leurs données sont supprimées trois mois après leur annulation.', signInRequired: 'Connecte-toi pour accepter le transfert de rôle.', acceptancePrompt: 'Tu es invité à reprendre un rôle actif pour un événement. Vérifie que tu es connecté avec la bonne adresse e-mail avant de confirmer.'
    },
    profile: { title: 'Profil', subtitle: 'Tes coordonnées et les paramètres de ton compte.', name: 'Nom', email: 'Adresse e-mail', phone: 'Téléphone', defaultClub: 'Club par défaut', notProvided: 'Non indiqué', deleteAccount: 'Supprimer le compte', signInRequired: 'Connecte-toi pour consulter ton profil.' },
    organizer: {
      authTitle: 'Connexion Organisateur',
      authSubtitle: 'Création d’événements en libre-service protégée par mot de passe.',
      signInTab: 'Connexion',
      signUpTab: 'Créer un compte',
      nameLabel: 'Nom / Club',
      emailLabel: 'E-mail',
      passwordLabel: 'Mot de passe',
      signInBtn: 'Se connecter',
      signUpBtn: 'Créer le compte',
      fillDemoBtn: 'Remplir compte démo',
      demoHint: 'Démo : ok@scmuenchenbuchsee.ch · Mot de passe : pitcheetah2027',
      invalidLogin: 'E-mail ou mot de passe invalide.',
      emailExists: 'Un compte existe déjà pour cet e-mail.',
      signOut: 'Déconnexion',
      dashboardEyebrow: 'Espace organisateur',
      dashboardTitle: 'Mes événements',
      createEventBtn: '+ Nouvel événement',
      privateBadge: 'PRIVÉ (BROUILLON)',
      publishedBadge: 'PUBLIÉ',
      openWorkspace: 'Gérer',
      tournamentsCount: 'Tournois',
      wizardTitle: 'Créer un nouvel événement',
      wizardStep1: '1. Événement',
      wizardStep2: '2. Premier tournoi',
      wizardStep3: '3. Compte / Connexion',
      eventName: 'Nom de l’événement',
      clubName: 'Club organisateur',
      regionalAssociation: 'Association régionale ASF',
      regionalAssociationPlaceholder: '— Choisir une association régionale —',
      venue: 'Lieu / Salle / Terrain',
      contactEmail: 'E-mail de contact',
      eventDescription: 'Description de l’événement (optionnel)',
      eventDescriptionPlaceholder:
        'ex. Informations sur la salle/surface, buvette & restauration, parking, accès ou points forts du tournoi…',
      saveEventDescription: 'Enregistrer la description',
      startDate: 'Date de début',
      endDate: 'Date de fin',
      tournamentDaysLabel: 'Jours de tournoi',
      tournamentDaysHint: 'Définissez les jours exacts du tournoi (ex. un week-end ou plusieurs week-ends non consécutifs).',
      addDayInputLabel: 'Ajouter un jour de tournoi',
      addDayBtn: '+ Ajouter ce jour',
      addNextDayBtn: '+ Jour suivant',
      addNextWeekBtn: '+ Semaine suivante',
      addNextWeekendBtn: '+ Week-end suivant',
      removeDayAria: 'Supprimer ce jour',
      dayHasTournamentsHint: 'Des tournois sont déjà planifiés ce jour-là.',
      atLeastOneDayHint: 'Au moins un jour de tournoi est requis.',
      dateUnscheduledOption: '— Ouvert (à placer dans le planificateur) —',
      demoAccountsHeading: 'Autres comptes organisateurs démo (cliquer pour remplir)',
      dayStartTime: 'Début de journée',
      dayEndTime: 'Fin de journée',
      privateNote: 'Tout nouvel événement démarre PRIVÉ et reste invisible tant qu’il n’est pas publié.',
      nextStep: 'Suivant',
      prevStep: 'Précédent',
      createPrivateEvent: 'Créer l’événement privé',
      addTournamentTitle: 'Ajouter un tournoi',
      customName: 'Nom du tournoi (optionnel)',
      sfvCategory: 'Catégorie officielle ASF',
      strengthLevel: 'Degré de force',
      date: 'Date',
      startTime: 'Heure de début',
      maxTeams: 'Nombre d’équipes',
      groupCount: 'Nombre de groupes',
      fieldCount: 'Nombre de terrains',
      playersOnPitch: 'Format (ex. 5 vs. 5)',
      maxSquadSize: 'Effectif max.',
      entryFeeDisplay: 'Finance d’inscription (CHF)',
      withReferee: 'Match avec arbitre',
      playingMode: 'Mode de jeu',
      includeLowerPlacement: 'Matchs de classement (5e/6e, 7e/8e place)',
      playTimeMinutes: 'Durée (min)',
      pauseMinutes: 'Pause (min)',
      rulePreset: 'Modèle de règles',
      showScoresPublicly: 'Afficher scores & classements publiquement',
      playerListPolicyLabel: 'Liste des joueurs',
      playerListMandatory: 'Obligatoire (doit être saisie par l’entraîneur)',
      playerListNone: 'Aucune liste (saisie désactivée)',
      noPlayerListNotice: 'Aucune liste des joueurs n’est demandée pour ce tournoi — la saisie est désactivée.',
      overlapWarning: 'Attention : chevauchement horaire avec un autre tournoi le même jour.',
      saveTournament: 'Enregistrer le tournoi',
      addTournamentBtn: '+ Ajouter un tournoi',
      loadingEvent: 'Chargement de l’événement…',
      missingEvent: 'Événement introuvable',
      loadingActivities: 'Chargement des activités…',
      pendingInvitesTitle: 'Invitations en attente',
      invitedStatus: 'Invité',
      revokeInvite: 'Révoquer',
      inviteFailed: 'Impossible d’envoyer l’invitation.',
      newDeskPassword: 'Nouveau mot de passe de la table de tournoi (à noter)',
      deskPasswordLabel: 'Mot de passe',
      deskPasswordHint: 'Générez un nouveau mot de passe pour l’afficher ici.',
      publishFailed: 'Impossible de publier l’événement.',
      actionFailed: 'Échec de l’opération.',
      unverifiedContact: 'Adresse de contact non vérifiée',
      verifyBeforePublish: 'Veuillez vérifier l’adresse de contact avant la publication.',
      contactWarning: 'Adresse de contact de l’événement non vérifiée',
      contactSent: 'E-mail de vérification envoyé.',
      enterContactCode: 'Saisir le code',
      resendContactCode: 'Renvoyer l’e-mail de vérification',
      wsTabOverview: 'Aperçu & Tournois',
      wsTabRegistrations: 'Inscriptions',
      eventRegistrationsSubtitle: 'Consulter les inscriptions de tous les tournois et confirmer plusieurs équipes en une seule fois.',
      eventRegistrationsLoading: 'Chargement des inscriptions…',
      eventRegistrationsEmpty: 'Aucune inscription pour cet événement pour le moment.',
      selectAllPending: 'Sélectionner toutes les inscriptions en attente',
      clearSelection: 'Effacer la sélection',
      confirmSelected: 'Confirmer la sélection',
      confirmingSelected: 'Traitement des confirmations…',
      batchConfirmSuccess: '{count} équipe(s) confirmée(s) et notifiée(s).',
      batchConfirmRejected: '{count} équipe(s) n’ont pas pu être confirmée(s).',
      selectedCount: '{count} sélectionnée(s)',
      wsTabPlanner: 'Planificateur',
      wsTabActivity: 'Journal d’activité',
      wsTabRegulations: 'Règlement événement',
      wsTabSettings: 'Paramètres & Accès',
      publishEventBtn: 'Publier l’événement',
      cancelledBadge: 'ANNULÉ',
      cancelEventBtn: 'Annuler l’événement',
      cancelEventModalTitle: 'Annuler définitivement l’événement ?',
      cancelEventModalDesc: 'Tous les tournois actifs seront annulés, {teams} inscription(s) seront annulées avec notification par e-mail. Un remboursement sera marqué pour {refunds} équipe(s) déjà payée(s).',
      cancelTournamentBtn: 'Annuler le tournoi',
      cancelTournamentModalTitle: 'Annuler définitivement le tournoi ?',
      cancelTournamentModalDesc: 'Les {teams} inscriptions actives seront annulées avec notification par e-mail. Un remboursement sera marqué pour {refunds} équipe(s) déjà payée(s).',
      cancellationReasonLabel: 'Motif d’annulation (optionnel, affiché publiquement et aux équipes)',
      confirmCancelAction: 'Confirmer l’annulation',
      refundOpenBadge: 'Remboursement dû',
      refundDoneBadge: 'Remboursé',
      markRefundDoneBtn: 'Marquer remboursé',
      publishModalTitle: 'Publier l’événement maintenant',
      editRegistrationWindowTitle: 'Modifier le délai d’inscription',
      publishNowOption: 'Ouvrir les inscriptions maintenant',
      publishScheduledOption: 'Ouvrir les inscriptions plus tard',
      publishDateLabel: 'Date',
      publishTimeLabel: 'Heure locale',
      publishCloseDateLabel: 'Délai d’inscription · Date',
      publishCloseTimeLabel: 'Délai d’inscription · Heure locale',
      confirmPublish: 'Publier l’événement maintenant',
      regOpensLabel: 'Inscriptions dès le',
      regClosesLabel: 'Inscriptions jusqu’au',
      editRegistrationWindowBtn: 'Modifier le délai',
      saveRegistrationWindowBtn: 'Enregistrer le délai',
      deadlineMustFollowOpening: 'Le délai doit être postérieur à l’ouverture des inscriptions.',
      openingTimeLocked: 'L’heure d’ouverture ne peut plus être modifiée après son passage.',
      coOrganizersHeading: 'Co-organisateurs',
      inviteEmailLabel: 'Inviter par e-mail',
      inviteBtn: 'Inviter',
      removeBtn: 'Retirer',
      sharedDeskHeading: 'Accès partagé table de tournoi',
      eventCode: 'Code événement',
      deskPassword: 'Mot de passe table',
      rotatePasswordBtn: 'Régénérer le mot de passe',
      emailLogHeading: 'E-mails déclenchés (aperçu prototype)',
      activityLog: {
        heading: 'Journal d’activité',
        subtitle: 'Historique chronologique des inscriptions, annulations, confirmations et mises à jour de cet événement.',
        filterAll: 'Tout',
        filterRegistrations: 'Inscriptions & paiements',
        filterCancellations: 'Annulations & remboursements',
        filterOperations: 'Organisation & envois',
        emailSentPrefix: 'E-mail à',
        openLinkBtn: 'Ouvrir →',
        emptyTitle: 'Aucune activité pour le moment',
        emptyDesc: 'Les inscriptions reçues, confirmations envoyées et annulations apparaîtront automatiquement ici.',
        types: {
          REGISTRATION_RECEIVED: 'Inscription reçue',
          REGISTRATION_WAITLISTED: 'Placé sur liste d’attente',
          CONFIRMATION_SENT: 'Confirmation envoyée',
          PAYMENT_RECORDED: 'Paiement enregistré',
          CANCELLATION_RECEIVED: 'Annulation reçue',
          REFUND_PROCESSED: 'Remboursement effectué',
          PLAYER_LIST_UPDATED: 'Liste de joueurs mise à jour',
          COACH_UPDATED: 'Responsable d’équipe modifié',
          SCHEDULE_PUBLISHED: 'Horaire publié',
          EVENT_PUBLISHED: 'Événement publié',
          EVENT_REGISTRATION_WINDOW_UPDATED: 'Délai d’inscription modifié',
          EVENT_UNPUBLISHED: 'Événement repassé en privé',
          EVENT_CANCELLED: 'Événement annulé',
          TOURNAMENT_CANCELLED: 'Tournoi annulé',
          CO_ORGANIZER_INVITED: 'Co-organisateur invité',
          NO_SHOW_RECORDED: 'Forfait / No-Show enregistré',
          PLAYER_LISTS_PURGED: 'Listes de joueurs supprimées',
        },
      },
      saveEventRegs: 'Enregistrer le règlement',
      manageTournament: 'Gérer le tournoi',
      duplicateTournamentBtn: 'Dupliquer',
      loadingTournament: 'Chargement du tournoi…',
      missingTournament: 'Tournoi introuvable',
      loadingRegistrations: 'Chargement des inscriptions…',
      saveChangeError: 'Impossible d’enregistrer la modification.',
      tTabRegistrations: 'Inscriptions',
      tTabPlayers: 'Joueurs',
      tTabSchedule: 'Groupes & Horaire',
      tTabRulesMatchday: 'Règles & Matchday',
      addTeamManualBtn: '+ Ajouter une équipe',
      confirmBtn: 'Confirmer',
      markPaidBtn: 'Marquer payée',
      waitlistBtn: 'Liste d’attente',
      promoteBtn: 'Promouvoir',
      cancelBtn: 'Annuler',
      capacityFullWarning: 'Le tournoi est complet ({confirmed}/{max} confirmées). Pour confirmer une autre équipe, déplace d’abord une équipe confirmée sur la liste d’attente ou annule-la.',
      playersPrivacyHeading: 'Listes privées & contrôle d’âge ASF',
      purgeNotice: 'Suppression automatique de toutes les listes le',
      purgeNowBtn: 'Supprimer toutes les listes maintenant',
      purgeConfirm: 'Toutes les listes de joueurs ont été supprimées définitivement.',
      purgedDone: 'Listes supprimées le',
      ageOk: 'ASF OK',
      ageReview: 'Vérifier l’âge',
      autoGenerateBtn: 'Générer groupes & horaire',
      publishScheduleBtn: 'Publier l’horaire',
      schedulePublishedBadge: 'HORAIRE PUBLIÉ',
      moveToGroupLabel: 'Groupe',
      sameClubWarning: 'Plusieurs équipes du même club dans ce groupe',
      groupBoardHeading: 'Répartition des groupes (glisser-déposer)',
      groupBoardHint: 'Glisse les équipes dans un groupe, réordonne-les dans le groupe ou dépose une équipe sur une autre pour les échanger.',
      unassignedTeamsHeading: 'Équipes non assignées',
      dropTeamHere: 'Déposer une équipe ici',
      unassignedOption: 'Non assignée',
      swapBadge: '⇄ Échanger',
      unassignDropHint: 'Déposer ici pour retirer l’équipe du groupe',
      shareLinksHeading: 'Liens & QR-Code',
      publicLinkLabel: 'Lien public live',
      tvLinkLabel: 'URL TV fixe (organisateur)',
      copyLink: 'Copier',
      copied: 'Copié !',
      printQr: 'Imprimer QR-Code',
      needAtLeastTwoTeams: 'Au moins 2 équipes confirmées requises.',
      tieResolverTitle: 'Résoudre une égalité parfaite',
      tieResolverDesc: 'Définissez l’ordre final manuellement pour débloquer la phase finale.',
      moveUp: 'Monter',
      moveDown: 'Descendre',
      confirmOrderBtn: 'Confirmer l’ordre',
      forfeitHeading: 'Absence / Forfait (selon règlement)',
      forfeitDesc: 'Applique automatiquement le score de forfait défini dans le règlement :',
      selectNoShowTeam: 'Sélectionner l’équipe',
      markNoShowBtn: 'Déclarer forfait (absent)',
      overrideHeading: 'Correction organisateur (tous les matchs)',
      overrideDesc: 'L’organisateur peut corriger des scores même après la fin d’un tour ou déclarer un match forfait.',
      saveOverride: 'Enregistrer',
      forfeitHome: 'Forfait Dom.',
      forfeitAway: 'Forfait Ext.',
      editFormatHeading: 'Modifier le format (tant que non publié)',
      schedulePreviewBadge: 'APERÇU (ÉQUIPES FICTIVES)',
      schedulePreviewNote: 'Aperçu du programme avec Équipe 1 – Équipe N en attendant les inscriptions confirmées.',
      groupsPreviewHeading: 'Répartition des groupes',
      knockoutTableauHeading: 'Tableau final (K.-O.)',
      placementTableauHeading: 'Tableau de classement',
      directPlacementHeading: 'Matchs de classement',
      estimatedEndLabel: 'Fin estimée',
      timeGuidelines: {
        overviewWarningBanner:
          'Remarque : au moins un tournoi ne respecte pas les recommandations (min. 50 min de jeu par équipe / max. 3h de présence).',
        minPlayTimeShortBadge: 'Temps de jeu min. : {min} min (< 50 min)',
        maxPresenceLongBadge: 'Présence : {presence} (> 3h)',
        summaryStats: 'Min. {min} min de jeu/équipe · Présence {presence}',
      },
      modes: {
        GROUP_ONLY: 'Phase de groupes uniquement',
        GROUP_AND_PLACEMENT: 'Groupes + Matchs de classement directs (1A–1B…)',
        GROUP_AND_KNOCKOUT: 'Groupes + Phase finale (sans classement)',
        GROUP_AND_KNOCKOUT_PLACEMENT: 'Groupes + Phase finale avec matchs de classement (3e, 5e, 7e)',
      },
      wizard: {
        stepOf: 'Étape {current} sur {total}',
        stepLabels: {
          event: 'Événement',
          category: 'Catégorie ASF',
          strengthLevel: 'Degré de force',
          name: 'Nom du tournoi',
          datetime: 'Date & Heure',
          teams: 'Nombre d’équipes',
          groups: 'Nombre de groupes',
          fields: 'Nombre de terrains',
          mode: 'Mode de jeu',
          playTime: 'Durée d’un match',
          pause: 'Pause',
          rules: 'Règlement',
          format: 'Format & Effectif',
          scores: 'Scores publics',
          playerList: 'Liste des joueurs',
          review: 'Vérifier l’horaire',
          tournaments: 'Tournois',
          planner: 'Planificateur',
          account: 'Compte / Connexion',
        },
        qEventTitle: 'Comment s’appelle ton événement et quand a-t-il lieu ?',
        qEventSubtitle: 'Un événement regroupe toutes les catégories d’un week-end. Il démarre en mode privé.',
        qCategoryTitle: 'Quelle catégorie ASF joue ?',
        qCategorySubtitle: 'Les années de naissance autorisées pour la liste des joueurs sont calculées automatiquement selon la catégorie ASF.',
        qStrengthTitle: 'Quel(s) degré(s) de force jouent ?',
        qStrengthSubtitle: 'Sélection multiple possible (ex. 1er & 2e degré) – ou « ouvert » pour tous les niveaux.',
        qNameTitle: 'Confirmer ou adapter le nom du tournoi',
        qNameSubtitle: 'Le nom est prérempli selon la catégorie et le degré de force – confirme-le ou personnalise-le.',
        qDatetimeTitle: 'Quand commence le tournoi ?',
        qDatetimeSubtitle: 'Choisis la date et l’heure du coup d’envoi dans la période de l’événement.',
        categoryGroupJunioren: 'Juniors (garçons / mixte)',
        categoryGroupJuniorinnen: 'Juniores (FF)',
        allowedBirthYearsLabel: 'Années de naissance autorisées',
        andYounger: 'et plus jeunes',
        birthYearShortPrefix: 'Né(e)',
        ageInvalidWarning: 'Année non autorisée',
        ageYoungerPlayingUp: 'Plus jeune (surclassement OK)',
        birthYearWarningBanner: 'Attention : au moins un joueur a une année de naissance invalide pour cette catégorie ASF.',
        qTeamsTitle: 'Combien d’équipes participent ?',
        qTeamsSubtitle: 'Choisis le nombre d’équipes participant à ce tournoi.',
        qGroupsTitle: 'En combien de groupes joue-t-on ?',
        qGroupsSubtitle: 'Les équipes sont réparties de manière équilibrée dans les groupes.',
        qFieldsTitle: 'Sur combien de terrains joue-t-on ?',
        qFieldsSubtitle: 'Tous les terrains sont numérotés automatiquement (Terrain 1…N).',
        qModeTitle: 'Quel mode de tournoi souhaites-tu utiliser ?',
        qModeSubtitle: 'Seuls les modes compatibles avec ton nombre de groupes sont proposés.',
        qPlayTimeTitle: 'Quelle est la durée d’un match ?',
        qPlayTimeSubtitle: 'Durée uniforme pour tous les matchs de ce tournoi.',
        qPauseTitle: 'Quelle pause entre les matchs ?',
        qPauseSubtitle: 'Temps de rotation entre deux tours. L’heure de fin est calculée en direct.',
        qRulesTitle: 'En salle ou en plein air – quel règlement s’applique ?',
        qRulesSubtitle: 'En plein air, les prescriptions d’exécution ASF 2026/27 s’appliquent généralement.',
        qFormatTitle: 'Quel format de jeu ?',
        qFormatSubtitle: 'Choisis le nombre de joueurs par terrain, la taille maximale de l’effectif et l’arbitrage.',
        qScoresTitle: 'Afficher les scores et le classement publiquement ?',
        qScoresSubtitle: 'Modifiable à tout moment dans l’espace organisateur.',
        qPlayerListTitle: 'Demander une liste de joueurs aux équipes ?',
        qPlayerListSubtitle: 'Les listes restent privées pour le CO. Toutes les données du tournoi sont supprimées automatiquement trois mois après la fin de l’événement.',
        qReviewTitle: 'Ton programme te convient-il ?',
        qReviewSubtitle: 'Vérifie le résumé et l’aperçu automatique de l’horaire (Équipe 1 – Équipe N).',
        customNumberLabel: 'Autre nombre',
        teamsPerGroupHint: 'Répartition',
        matchesSummaryHint: 'Calcul en direct',
        modeDescriptions: {
          GROUP_ONLY: 'Tous contre tous dans le groupe. Classement final direct après la phase de groupes.',
          GROUP_AND_PLACEMENT: '1er Gr. A vs 1er Gr. B, 2e vs 2e, 3e vs 3e – chaque équipe joue un match final.',
          GROUP_AND_KNOCKOUT: 'Phase de groupes suivie des quarts/demi-finales et de la finale.',
          GROUP_AND_KNOCKOUT_PLACEMENT: 'Phase finale complète avec matchs des perdants (3e, 5e, 7e place).',
        },
        presetDescriptions: {
          SFV_INDOOR_FUTSAL: 'Coups francs directs (sauf passe en retrait), plafond → indirect ligne médiane, ballon futsal.',
          SFV_INDOOR_HALL: 'Coups francs indirects, plafond → indirect ligne médiane, rentrée au pied.',
          SFV_OUTDOOR: 'En principe selon les prescriptions d’exécution ASF football des enfants et des jeunes 2026/27.',
          KINDERFUSSBALL: 'Règles adaptées au football des enfants, sans hors-jeu.',
        },
        scoresPublicTitle: 'Afficher les scores et classements',
        scoresPublicDesc: 'Parents, spectateurs et écran TV voient tous les résultats en direct.',
        scoresHiddenTitle: 'Masquer les scores',
        scoresHiddenDesc: 'Seul l’horaire est visible publiquement et sur la TV, sans scores ni classement.',
        playerListMandatoryTitle: 'Liste des joueurs obligatoire',
        playerListMandatoryDesc: 'Les entraîneurs saisissent noms, naissance et numéros (privé) ; le speaker voit les noms.',
        playerListNoneTitle: 'Aucune liste de joueurs',
        playerListNoneDesc: 'Aucune donnée de joueur n’est collectée pour ce tournoi.',
        withRefereeTitle: 'Avec arbitre',
        withoutRefereeTitle: 'Sans arbitre (fair-play)',
        reviewEditBtn: 'Modifier',
        matchesCountUnit: 'matchs',
        teamsCountUnit: 'équipes',
        fieldsCountUnit: 'terrains',
        groupsCountUnit: 'groupes',
        totalDurationLabel: 'Durée du tournoi',
        startTimeOpenBadge: 'Heure ouverte',
        startTimeOpenHint: 'L’heure de début reste ouverte et sera attribuée ensuite par glisser-déposer dans le planificateur.',
        addToEventBtn: 'Ajouter ce tournoi',
        saveChangesBtn: 'Enregistrer les modifications',
        addAnotherTournamentBtn: '+ Ajouter un autre tournoi',
        continueToPlannerBtn: 'Continuer vers le planificateur →',
        qTournamentsTitle: 'Tes tournois pour cet événement',
        qTournamentsSubtitle: 'Ajoute autant de catégories que souhaité. À l’étape suivante, répartis-les par glisser-déposer sur les jours disponibles.',
        qPlannerTitle: 'Répartir les tournois sur les jours',
        qPlannerSubtitle: 'Glisse chaque tournoi sur un créneau disponible. La hauteur est proportionnelle à sa durée. Si cela ne rentre pas, modifie directement un tournoi.',
        removeTournamentBtn: 'Retirer',
        editingTournamentBanner: 'Modifier le tournoi',
        saveAndAddAnotherBtn: 'Enregistrer & autre tournoi',
        saveAndOpenPlannerBtn: 'Enregistrer & planificateur →',
        tournamentSavedBanner: 'Enregistré ! {count} tournoi(s) dans cet événement – configure maintenant le suivant.',
        emptyTournamentsTitle: 'Aucun tournoi créé',
        emptyTournamentsDesc: 'Crée maintenant tes catégories (l’heure reste ouverte) puis répartis-les par glisser-déposer dans le planificateur.',
        addFirstTournamentBtn: '+ Créer le premier tournoi',
        unscheduledBanner: '{count} tournoi(s) sans heure de début – place-les maintenant dans le planificateur.',
        openPlannerBtn: 'Ouvrir le planificateur →',
        templateCardTitle: 'Utiliser un tournoi existant comme modèle',
        templateCardSubtitle: 'Reprend tous les réglages (équipes, groupes, terrains, durée, mode, règlement) – il ne reste qu’à ajuster par ex. la catégorie ou le niveau.',
        templateSelectLabel: 'Choisir un modèle',
        applyTemplateBtn: 'Appliquer le modèle',
        templateAppliedBanner: 'Modèle appliqué : « {name} ». Tous les réglages peuvent être modifiés directement ci-dessous.',
        resetTemplateBtn: 'Recommencer à zéro',
        backToReviewBtn: 'Retour au récapitulatif',
        defaultBadge: 'Par défaut',
        defaultsReviewHint: 'Tous les paramètres (y compris les valeurs par défaut comme terrains, pause 2 min., liste de joueurs, arbitre & scores) peuvent être modifiés directement ici.',
        templateConfirmStepLabel: 'Confirmer le modèle',
        templateConfirmTitle: 'Confirmer le degré de force et le nom du tournoi',
        templateConfirmSubtitle: 'Les autres réglages ont été repris de « {name} ». Vérifie le degré de force et le nom avant de passer au récapitulatif.',
        confirmTemplateBtn: 'Confirmer & voir le récapitulatif →',
      },
      planner: {
        unscheduledHeading: 'Non planifiés',
        unscheduledEmpty: 'Tous les tournois sont placés sur les jours.',
        dragHint: 'Glisse-dépose un tournoi sur un jour (ou clique sur un jour). Glisser ici annule le placement.',
        timeLabel: 'Heure',
        groupsShort: 'gr.',
        fieldsShort: 'terr.',
        dailyWindowLabel: 'Plage horaire quotidienne',
        scheduledCount: '{scheduled} sur {total} planifiés',
        freeTimeLabel: 'Libre : {time}',
        overflowBadge: 'Dépasse la journée',
        overlapBadge: 'Chevauchement',
        fitWarningBanner: 'Au moins un tournoi dépasse la journée ou se chevauche. Modifie le nombre d’équipes, la durée des matchs ou le mode.',
        allFitBanner: 'Tous les tournois planifiés tiennent sans conflit dans les créneaux disponibles.',
        placeOnDayLabel: 'Placer sur',
        unscheduleBtn: 'Retirer',
        editBtn: 'Modifier',
        lockedBadge: 'Publié',
        editModalTitle: 'Adapter le tournoi',
        durationChangeLabel: 'Durée calculée',
        saveEditBtn: 'Appliquer',
        dropHereHint: 'Déposer ici',
        earlierBtn: '−15 min',
        laterBtn: '+15 min',
      },
    },
  },
  en: {
    navOrganizer: 'Organizer',
    navMyRegistrations: 'My Registrations',
    loadingDirectory: 'Loading tournaments…',
    directoryLoadError: 'Could not load the tournament directory.',
    registerTeam: 'register',
    registrationOpensAt: 'Registration opens',
    registration: {
      eyebrow: 'Registration',
      title: 'Register Team(s)',
      subtitle: 'Register one or multiple teams with your Pitcheetah account. You can add or update your player list anytime in your Coach Workspace.',
      selectTeamsHeading: '2. Teams & Team Coaches',
      addAnotherTeam: '+ Add Another Team',
      removeTeam: 'Remove',
      tournamentLabel: 'Tournament / Category',
      clubNameLabel: 'Club Name',
      teamNameLabel: 'Team Suffix (optional)',
      teamNamePlaceholder: 'e.g. orange, black, a',
      fullTeamNameLabel: 'Full team name',
      trainerSectionHeading: '1. Your Contact Details (Default Team Coach)',
      trainerNameLabel: 'Full Name',
      trainerEmailLabel: 'Email',
      trainerPhoneLabel: 'Phone Number',
      sameResponsibleLabel: 'Submitting person is the responsible coach for this team',
      teamResponsibleHeading: 'Team Responsible (Coach)',
      teamResponsibleNameLabel: 'Coach Name',
      teamResponsibleEmailLabel: 'Coach Email',
      teamResponsiblePhoneLabel: 'Coach Phone Number',
      registeredByLabel: 'Registered by',
      optionalAccountLabel: 'Also link registrations to a reusable account (optional)',
      optionalAccountDesc: 'No account required — you always receive a private link by email.',
      submitButton: 'Submit Registration',
      waitlistWarning: 'This tournament is full — new teams join the Waitlist automatically.',
      noOpenTournaments: 'No tournaments in this event are currently open for registration.',
      lockedNotice: 'Registration opens on',
      closedNotice: 'The registration deadline passed on',
      closedWithoutDeadline: 'Registration is closed because no deadline has been set.',
      accountRequired: 'Pitcheetah account required',
      accountHint: 'To register a team, you need a free Pitcheetah account with a verified email address. You can then manage player lists and download receipts.',
      signInOrCreate: 'Sign in or create an account',
      verifyTitle: 'Email address not yet verified',
      verifyHint: 'Before registering teams, verify your email address ({email}) using the link in your inbox.',
      coachVerificationSent: 'A verification email was sent to coaches with a different email address.',
      submitFailed: 'Could not submit the registration.',
      incomplete: 'Check the contact details and select a club and an open tournament for each team.',
      sending: 'Sending…',
      teamNumber: 'Team #{number}',
      confirmedTitle: 'Registration Received',
      confirmedEmailHint: 'We sent a confirmation of your registration to:',
      openManagePortal: 'Open Team Portal & Player List',
    },
    trainerPortal: {
      eyebrow: 'Coach Workspace',
      title: 'My Registrations & Player List',
      invalidToken: 'This management link is invalid.',
      teamSwitcherLabel: 'Select Team',
      statusLabel: 'Registration Status',
      teamResponsibleHeading: 'Team Responsible (Coach)',
      teamResponsibleHint: 'Every team needs a responsible coach with email and phone number (editable anytime before kickoff).',
      saveResponsibleBtn: 'Save Coach Details',
      responsibleSavedFeedback: 'Coach details saved',
      editResponsibleBtn: 'Edit Coach',
      cancelRegistrationBtn: 'Cancel Registration',
      cancelModalTitle: 'Cancel Registration?',
      cancelModalBody: 'Do you really want to cancel this registration?',
      cancelPolicyCheckbox: 'I have read and accept the cancellation policy (the organizer will be notified immediately by email).',
      cancelPaidRefundHint: 'Note: Since the entry fee was already paid, any applicable refund will be handled by the organizer according to the cancellation policy.',
      tournamentCancelledBanner: 'This tournament has been cancelled by the organizer.',
      cancelLockedNotice: 'Your participation is already confirmed or paid. Cancellation is only possible directly via the organizer (please observe the cancellation terms in the Tournament Regulations):',
      loadingWorkspace: 'Loading coach workspace…',
      loadingRegistration: 'Loading registration…',
      missingRegistration: 'Registration not found or access denied.',
      verificationRequired: 'Email verification required',
      verifyAccount: 'Verify your email address ({email}) to manage your teams, squads and registrations.',
      minimumPassword: 'The password must contain at least 8 characters.',
      passwordHint: 'at least 8 characters',
      forgotPassword: 'Forgot your password?',
      coachSaveFailed: 'Could not save coach details.',
      playersSaveFailed: 'Could not save the player list.',
      unverifiedCoach: 'Email unverified',
      verifyCoach: 'The coach’s email address ({email}) has not been verified.',
      playerListHeading: 'Player List (Mandatory)',
      playerListAfterConfirmation: 'The player list will be available after registration is confirmed.',
      cancelRegistration: 'Cancel registration',
      cancelPolicy: 'Pending and waitlisted teams may withdraw free of charge. For confirmed or paid teams, cancellation is free at least 30 days before the tournament. The fee is 50% of the entry fee 7–29 days before and 100% from 6 days before until kickoff.',
      cancelAccept: 'I accept the cancellation terms in the tournament regulations.',
      cancelCharge: 'Cancellation fee',
      cancelSuccess: 'Registration cancelled',
      playerListMissingWarning: 'A player list is mandatory for this tournament. Please complete it before kickoff.',
      privacyBanner: 'Privacy: Player data is strictly private to the organizer. All Tournament data is automatically deleted three months after the Event ends.',
      squadCount: 'players entered',
      squadOverLimit: 'Warning: Exceeds tournament max squad size.',
      addPlayer: '+ Add Player',
      savePlayers: 'Save Player List',
      savedFeedback: 'Player list saved',
      lockedAfterKickoff: 'Tournament has started — contact the organizer for roster changes.',
      firstName: 'First Name',
      lastName: 'Last Name',
      dateOfBirth: 'Date of Birth',
      jerseyNumber: '#',
      remove: 'Remove',
      magicAccess: {
        eyebrow: 'Passwordless Access — Magic Link',
        requestTitle: 'Find all my registrations',
        requestSubtitle: 'Enter your email address and we will send you a time-limited Magic Link (valid 24h) to view and manage all your teams across all events — no account required.',
        emailLabel: 'Your email address',
        sendLinkBtn: 'Send Magic Link',
        demoFillBtn: 'Fill demo coach',
        sentTitle: 'Magic Link Sent',
        sentNeutralNotice: 'If team registrations exist for this email address, we have just sent you a personal Magic Link.',
        prototypeOpenLinkBtn: 'Open Magic Link Now (Prototype Preview) →',
        requestAnotherBtn: 'Use a different email',
        invalidLinkTitle: 'Magic Link invalid or expired',
        invalidLinkDesc: 'Please request a fresh Magic Link to view your registrations.',
        overviewTitle: 'My Registrations & Tournaments',
        overviewSubtitle: 'All teams across every event where your email is listed as the responsible coach or submitting person.',
        noRegistrationsTitle: 'No registrations found',
        noRegistrationsDesc: 'There are currently no team registrations linked to this email address.',
        roleCoachBadge: 'Team Coach',
        roleSubmitterBadge: 'Registered by you',
        manageTeamBtn: 'Manage Team →',
      },
    },
    regStatus: {
      PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      PAID: 'Paid',
      WAITLISTED: 'Waitlisted',
      CANCELLED: 'Cancelled',
      NO_SHOW: 'No-Show',
    },
    platformAdmin: {
      title: 'Platform Admin', subtitle: 'Manage pilot access and user roles.', invitations: 'Pilot invitations', users: 'Users', email: 'Email address', expiryDays: 'Valid for (days)', sendInvitation: 'Send invitation', acceptInvitation: 'Accept pilot invitation', revoke: 'Revoke', pending: 'Pending', accepted: 'Accepted', revoked: 'Revoked', expired: 'Expired', searchUsers: 'Search users', assignAdmin: 'Appoint Platform Admin', platformAdminRole: 'Platform Admin', eventRoles: 'Event roles', organizerRole: 'Organizer', trainerRole: 'Trainer', trainerAsSubmitter: 'registration submitter', trainerAsCoach: 'verified coach email', trainerAsBoth: 'submitter and coach', pilotAccess: 'Can create Events', yes: 'Yes', no: 'No', loadFailed: 'Could not load admin data.', sent: 'Invitation sent.', emptyInvitations: 'No pilot invitations yet.', emptyUsers: 'No users found.', expiresAt: 'Expires', invitedBy: 'Invited by', emailVerification: 'Email', verified: 'Verified', unverified: 'Unverified', accessRequired: 'Platform Admin access required.', pilotAccessRequired: 'A pilot invitation is required to create an Event.', createEventAccess: 'Can organize new tournaments', bootstrapTitle: 'Appoint the initial admin through an IAM-protected bootstrap job.'
    },
    accountDeletion: {
      title: 'Delete account', subtitle: 'Transfer active Trainer and Organizer roles first.', requestButton: 'Request deletion', cancelRequest: 'Cancel deletion request', impactHeading: 'These roles need a successor', noHandover: 'No active Tournament roles require handover. You can delete your account immediately after confirmation.', activeUntilAccepted: 'Your account stays active and usable until every successor accepts. It will not be deactivated or deleted before then.', roleOrganizer: 'Organizer', roleTrainer: 'Trainer', successorEmail: 'Successor email', pending: 'Awaiting confirmation', accepted: 'Handover accepted', emptyPending: 'No pending deletion request.', loadFailed: 'Could not load deletion information.', requestFailed: 'Could not create the deletion request.', requestCreated: 'Successors were notified. Your account stays active until every handover is accepted.', acceptButton: 'Accept role', acceptFailed: 'Could not confirm the role handover.', acceptedFeedback: 'Role handover accepted.', deletionComplete: 'The requesting account was deleted. You remain signed in.', selfDeletionComplete: 'Your account has been permanently deleted and you have been signed out.', confirmTitle: 'Delete account permanently?', confirmBody: 'The account and all saved Trainer squads will be deleted. This cannot be undone.', confirmButton: 'Delete account', cancelConfirm: 'Go back', replaceButton: 'Save successor', emailMismatch: 'Sign in with the email address that received the handover request.', lastAdmin: 'Appoint another Platform Admin before deleting this account.', cancelledTournamentNote: 'Cancelled Tournaments do not require handover. Their data is deleted three months after cancellation.', signInRequired: 'Sign in to accept the role handover.', acceptancePrompt: 'You were asked to take over an active Event role. Check that you are signed in with the matching email before accepting.'
    },
    profile: { title: 'Profile', subtitle: 'Your contact details and account settings.', name: 'Name', email: 'Email address', phone: 'Phone number', defaultClub: 'Default club', notProvided: 'Not provided', deleteAccount: 'Delete account', signInRequired: 'Sign in to view your profile.' },
    organizer: {
      authTitle: 'Organizer Sign In',
      authSubtitle: 'Self-service event management protected by password to safeguard private youth player lists.',
      signInTab: 'Sign In',
      signUpTab: 'Create Account',
      nameLabel: 'Name / Club',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      fillDemoBtn: 'Fill Demo Organizer',
      demoHint: 'Demo account: ok@scmuenchenbuchsee.ch · Password: pitcheetah2027',
      invalidLogin: 'Invalid email or password.',
      emailExists: 'An account already exists for this email.',
      signOut: 'Sign Out',
      dashboardEyebrow: 'Organizer Workspace',
      dashboardTitle: 'My Events',
      createEventBtn: '+ Create New Event',
      privateBadge: 'PRIVATE (DRAFT)',
      publishedBadge: 'PUBLISHED',
      openWorkspace: 'Manage',
      tournamentsCount: 'Tournaments',
      wizardTitle: 'Create New Event',
      wizardStep1: '1. Event Basics',
      wizardStep2: '2. First Tournament',
      wizardStep3: '3. Account / Sign In',
      eventName: 'Event Name (e.g. 30th Buchsicup 2027)',
      clubName: 'Organizing Club',
      regionalAssociation: 'SFV Regional Association',
      regionalAssociationPlaceholder: '— Select Regional Association —',
      venue: 'Venue / Hall / Pitch',
      contactEmail: 'Organizer Contact Email',
      eventDescription: 'Event Description (optional)',
      eventDescriptionPlaceholder:
        'e.g. Hall/surface details, catering & refreshments, parking, arrival info, or tournament highlights…',
      saveEventDescription: 'Save Description',
      startDate: 'Start Date',
      endDate: 'End Date',
      tournamentDaysLabel: 'Tournament Days',
      tournamentDaysHint: 'Define discrete tournament days (e.g., a single weekend or multiple non-contiguous weekends).',
      addDayInputLabel: 'Add another tournament day',
      addDayBtn: '+ Add Day',
      addNextDayBtn: '+ Next Day',
      addNextWeekBtn: '+ Next Week',
      addNextWeekendBtn: '+ Next Weekend',
      removeDayAria: 'Remove tournament day',
      dayHasTournamentsHint: 'Tournaments are currently scheduled on this day.',
      atLeastOneDayHint: 'At least one tournament day is required.',
      dateUnscheduledOption: '— Open (place in Day Planner) —',
      demoAccountsHeading: 'Demo Organizers (click to fill credentials)',
      dayStartTime: 'Day Starts At',
      dayEndTime: 'Day Ends At',
      privateNote: 'Every new event starts PRIVATE and is invisible to others until you explicitly publish it.',
      nextStep: 'Next',
      prevStep: 'Back',
      createPrivateEvent: 'Create Private Event',
      addTournamentTitle: 'Add Tournament',
      customName: 'Tournament Name (optional)',
      sfvCategory: 'Official SFV Category',
      strengthLevel: 'Strength Level',
      date: 'Date',
      startTime: 'Start Time',
      maxTeams: 'Number of Teams',
      groupCount: 'Number of Groups',
      fieldCount: 'Number of Fields',
      playersOnPitch: 'Players on Pitch (e.g. 5 vs. 5)',
      maxSquadSize: 'Max Squad Size',
      entryFeeDisplay: 'Entry Fee (CHF)',
      withReferee: 'With referee',
      playingMode: 'Playing Mode',
      includeLowerPlacement: 'Include lower placement games (5th/6th, 7th/8th)',
      playTimeMinutes: 'Play Time (min)',
      pauseMinutes: 'Pause (min)',
      rulePreset: 'Rule Preset (Turnierreglement)',
      showScoresPublicly: 'Show scores & standings publicly',
      playerListPolicyLabel: 'Player List Policy',
      playerListMandatory: 'Mandatory (required from trainer)',
      playerListNone: 'No player list (cannot be entered)',
      noPlayerListNotice: 'No player list is requested for this tournament — trainers cannot enter players.',
      overlapWarning: 'Warning: Time overlaps with another tournament on the same date (parallel tournaments are out of scope for v1).',
      saveTournament: 'Save Tournament',
      addTournamentBtn: '+ Add Tournament',
      loadingEvent: 'Loading event…',
      missingEvent: 'Event not found',
      loadingActivities: 'Loading activities…',
      pendingInvitesTitle: 'Pending invitations',
      invitedStatus: 'Invited',
      revokeInvite: 'Revoke',
      inviteFailed: 'Could not send the invitation.',
      newDeskPassword: 'New tournament desk password (please record it)',
      deskPasswordLabel: 'Password',
      deskPasswordHint: 'Generate a new password to display it here.',
      publishFailed: 'Could not publish the event.',
      actionFailed: 'Action failed.',
      unverifiedContact: 'Contact email unverified',
      verifyBeforePublish: 'Verify the contact email before publishing.',
      contactWarning: 'Event contact email not yet verified',
      contactSent: 'Verification email sent.',
      enterContactCode: 'Enter code',
      resendContactCode: 'Resend verification email',
      wsTabOverview: 'Overview & Tournaments',
      wsTabRegistrations: 'Registrations',
      eventRegistrationsSubtitle: 'Review registrations across all tournaments and confirm pending teams in one batch.',
      eventRegistrationsLoading: 'Loading registrations…',
      eventRegistrationsEmpty: 'There are no registrations for this event yet.',
      selectAllPending: 'Select all pending',
      clearSelection: 'Clear selection',
      confirmSelected: 'Confirm selected',
      confirmingSelected: 'Processing confirmations…',
      batchConfirmSuccess: '{count} team(s) confirmed and notified.',
      batchConfirmRejected: '{count} team(s) could not be confirmed.',
      selectedCount: '{count} selected',
      wsTabPlanner: 'Day Planner',
      wsTabActivity: 'Activity Log',
      wsTabRegulations: 'Event Regulations',
      wsTabSettings: 'Settings & Access',
      publishEventBtn: 'Publish Event',
      cancelledBadge: 'CANCELLED',
      cancelEventBtn: 'Cancel Event',
      cancelEventModalTitle: 'Cancel Event permanently?',
      cancelEventModalDesc: 'All active tournaments will be cancelled, {teams} active team registration(s) will be cancelled and notified by email. A refund will be flagged for {refunds} already paid team(s).',
      cancelTournamentBtn: 'Cancel Tournament',
      cancelTournamentModalTitle: 'Cancel Tournament permanently?',
      cancelTournamentModalDesc: 'All {teams} active team registrations will be cancelled and notified by email. A refund will be flagged for {refunds} already paid team(s).',
      cancellationReasonLabel: 'Cancellation reason (optional, shown publicly and to teams)',
      confirmCancelAction: 'Confirm Cancellation',
      refundOpenBadge: 'Refund open',
      refundDoneBadge: 'Refunded',
      markRefundDoneBtn: 'Mark Refunded',
      publishModalTitle: 'Publish Event Now',
      editRegistrationWindowTitle: 'Edit Registration Deadline',
      publishNowOption: 'Open registration immediately (Now)',
      publishScheduledOption: 'Open registration later',
      publishDateLabel: 'Date',
      publishTimeLabel: 'Time (local)',
      publishCloseDateLabel: 'Registration deadline · Date',
      publishCloseTimeLabel: 'Registration deadline · Time (local)',
      confirmPublish: 'Publish Event Now',
      regOpensLabel: 'Registration opens',
      regClosesLabel: 'Registration closes',
      editRegistrationWindowBtn: 'Edit Registration Deadline',
      saveRegistrationWindowBtn: 'Save Registration Deadline',
      deadlineMustFollowOpening: 'The deadline must be later than the registration opening time.',
      openingTimeLocked: 'The opening time can no longer change after registration opens.',
      coOrganizersHeading: 'Co-Organizers (Equal Rights)',
      inviteEmailLabel: 'Invite by Email',
      inviteBtn: 'Invite',
      removeBtn: 'Remove',
      sharedDeskHeading: 'Shared Desk Login (Club Laptop)',
      eventCode: 'Event Code',
      deskPassword: 'Desk Password',
      rotatePasswordBtn: 'Rotate Password',
      emailLogHeading: 'Action-Triggered Emails (Prototype Preview)',
      activityLog: {
        heading: 'Activity Log',
        subtitle: 'Chronological feed of registrations, cancellations, confirmations, and status changes for this event.',
        filterAll: 'All',
        filterRegistrations: 'Registrations & Payments',
        filterCancellations: 'Cancellations & Refunds',
        filterOperations: 'Operations & Dispatch',
        emailSentPrefix: 'Email to',
        openLinkBtn: 'Open →',
        emptyTitle: 'No activity yet',
        emptyDesc: 'As registrations arrive, confirmations are sent, or statuses change, they will appear here automatically.',
        types: {
          REGISTRATION_RECEIVED: 'Registration received',
          REGISTRATION_WAITLISTED: 'Placed on waitlist',
          CONFIRMATION_SENT: 'Confirmation sent',
          PAYMENT_RECORDED: 'Payment recorded',
          CANCELLATION_RECEIVED: 'Cancellation received',
          REFUND_PROCESSED: 'Refund completed',
          PLAYER_LIST_UPDATED: 'Player list updated',
          COACH_UPDATED: 'Team coach updated',
          SCHEDULE_PUBLISHED: 'Schedule published',
          EVENT_PUBLISHED: 'Event published',
          EVENT_REGISTRATION_WINDOW_UPDATED: 'Registration deadline updated',
          EVENT_UNPUBLISHED: 'Event reverted to private',
          EVENT_CANCELLED: 'Event cancelled',
          TOURNAMENT_CANCELLED: 'Tournament cancelled',
          CO_ORGANIZER_INVITED: 'Co-organizer invited',
          NO_SHOW_RECORDED: 'No-show / Forfeit recorded',
          PLAYER_LISTS_PURGED: 'Player lists purged',
        },
      },
      saveEventRegs: 'Save Event Regulations',
      manageTournament: 'Manage Tournament',
      duplicateTournamentBtn: 'Duplicate',
      loadingTournament: 'Loading tournament…',
      missingTournament: 'Tournament not found',
      loadingRegistrations: 'Loading registrations…',
      saveChangeError: 'Could not save the change.',
      tTabRegistrations: 'Registrations',
      tTabPlayers: 'Player Lists',
      tTabSchedule: 'Groups & Schedule',
      tTabRulesMatchday: 'Rules & Matchday',
      addTeamManualBtn: '+ Add Team Manually',
      confirmBtn: 'Confirm',
      markPaidBtn: 'Mark Paid',
      waitlistBtn: 'Waitlist',
      promoteBtn: 'Promote',
      cancelBtn: 'Cancel',
      capacityFullWarning: 'Tournament is full ({confirmed}/{max} confirmed). To confirm another team, first move a confirmed team to the waitlist or cancel it.',
      playersPrivacyHeading: 'Private Player Lists & SFV Age Verification',
      purgeNotice: 'Automatic permanent purge of all player lists on',
      purgeNowBtn: 'Delete All Player Lists Now',
      purgeConfirm: 'All private player lists for this event have been permanently deleted.',
      purgedDone: 'Player lists purged on',
      ageOk: 'SFV OK',
      ageReview: 'Check Birth Year',
      autoGenerateBtn: 'Auto-Generate Groups & Schedule',
      publishScheduleBtn: 'Publish Schedule',
      schedulePublishedBadge: 'SCHEDULE PUBLISHED',
      moveToGroupLabel: 'Group',
      sameClubWarning: 'Multiple teams from the same club in this group',
      groupBoardHeading: 'Group Assignment (Drag & Drop)',
      groupBoardHint: 'Drag teams into a group, reorder up/down within a group, or drop a team directly onto another team to swap them.',
      unassignedTeamsHeading: 'Unassigned Teams',
      dropTeamHere: 'Drop team here',
      unassignedOption: 'Unassigned',
      swapBadge: '⇄ Swap',
      unassignDropHint: 'Drop here to remove team from its group',
      shareLinksHeading: 'Share Links & QR Code',
      publicLinkLabel: 'Public Live Link (Parents & Coaches)',
      tvLinkLabel: 'Fixed Venue TV URL (Organizer only)',
      copyLink: 'Copy',
      copied: 'Copied!',
      printQr: 'Print QR Code',
      needAtLeastTwoTeams: 'At least 2 confirmed teams are required.',
      tieResolverTitle: 'Resolve Unbreakable Group Tie Manually',
      tieResolverDesc: 'Set the final rank order (e.g. after shootout or coin toss) to unlock knockout/placement matches.',
      moveUp: 'Up',
      moveDown: 'Down',
      confirmOrderBtn: 'Confirm Final Order',
      forfeitHeading: 'Team No-Show / Forfeit (per Regulations)',
      forfeitDesc: 'Automatically applies the Tournament Regulations default forfeit score:',
      selectNoShowTeam: 'Select Team',
      markNoShowBtn: 'Mark Team No-Show (Forfeit)',
      overrideHeading: 'Organizer Result Override (All Rounds)',
      overrideDesc: 'Unlike the Scorekeeper, an Event Organizer may correct results from completed rounds or forfeit individual matches.',
      saveOverride: 'Save',
      forfeitHome: 'Forfeit Home',
      forfeitAway: 'Forfeit Away',
      editFormatHeading: 'Edit Tournament Format (while unpublished)',
      schedulePreviewBadge: 'PREVIEW (PLACEHOLDERS)',
      schedulePreviewNote: 'Live preview schedule using placeholder teams (Team 1 – Team N) until teams are confirmed.',
      groupsPreviewHeading: 'Groups Overview',
      knockoutTableauHeading: 'Knockout Bracket',
      placementTableauHeading: 'Classification Bracket',
      directPlacementHeading: 'Placement Matches',
      estimatedEndLabel: 'Estimated end time',
      timeGuidelines: {
        overviewWarningBanner:
          'Heads up: At least one tournament does not meet the guidelines (min. 50 min playing time per team / max. 3h presence time).',
        minPlayTimeShortBadge: 'Min. play time: {min} min (< 50 min)',
        maxPresenceLongBadge: 'Presence: {presence} (> 3h)',
        summaryStats: 'Min. {min} min play/team · Presence {presence}',
      },
      modes: {
        GROUP_ONLY: 'Group stage only',
        GROUP_AND_PLACEMENT: 'Group stage + Direct placement games (1A–1B…)',
        GROUP_AND_KNOCKOUT: 'Group stage + Knockout (Finals only)',
        GROUP_AND_KNOCKOUT_PLACEMENT: 'Group stage + Knockout with placement games (3rd, 5th, 7th)',
      },
      wizard: {
        stepOf: 'Step {current} of {total}',
        stepLabels: {
          event: 'Event Details',
          category: 'SFV Category',
          strengthLevel: 'Strength Level',
          name: 'Tournament Name',
          datetime: 'Date & Kickoff',
          teams: 'Teams',
          groups: 'Groups',
          fields: 'Fields',
          mode: 'Playing Mode',
          playTime: 'Play Time',
          pause: 'Pause',
          rules: 'Ruleset',
          format: 'Format & Squad',
          scores: 'Public Scores',
          playerList: 'Player List',
          review: 'Review Schedule',
          tournaments: 'Tournaments',
          planner: 'Day Planner',
          account: 'Account / Sign In',
        },
        qEventTitle: 'What is your event called and when does it take place?',
        qEventSubtitle: 'An event groups all age-category tournaments for a weekend. It starts private.',
        qCategoryTitle: 'Which official SFV category is playing?',
        qCategorySubtitle: 'Allowed birth years for player list validation are automatically determined from the SFV category.',
        qStrengthTitle: 'Which strength level(s) are playing?',
        qStrengthSubtitle: 'Select one or multiple levels (e.g. Level 1 & Level 2) — or "Open" for mixed levels.',
        qNameTitle: 'Confirm or customize tournament name',
        qNameSubtitle: 'Pre-filled from category and strength level — confirm as suggested or customize it.',
        qDatetimeTitle: 'When does this tournament kick off?',
        qDatetimeSubtitle: 'Choose the date and start time within your event dates.',
        categoryGroupJunioren: 'Juniors (Boys / Mixed)',
        categoryGroupJuniorinnen: 'Girls (FF)',
        allowedBirthYearsLabel: 'Allowed birth years',
        andYounger: 'and younger',
        birthYearShortPrefix: 'Born',
        ageInvalidWarning: 'Invalid birth year',
        ageYoungerPlayingUp: 'Younger (playing up OK)',
        birthYearWarningBanner: 'Warning: At least one player has an invalid birth year for this SFV category.',
        qTeamsTitle: 'How many teams are playing?',
        qTeamsSubtitle: 'Choose the number of participating teams for this tournament.',
        qGroupsTitle: 'How many groups do you want?',
        qGroupsSubtitle: 'Teams are distributed evenly across the chosen number of groups.',
        qFieldsTitle: 'How many fields are available?',
        qFieldsSubtitle: 'Fields are numbered automatically (Field 1…N).',
        qModeTitle: 'Which playing mode do you want to use?',
        qModeSubtitle: 'Only playing modes valid for your chosen group count are shown.',
        qPlayTimeTitle: 'How long is each match?',
        qPlayTimeSubtitle: 'Uniform play time across all matches in this tournament.',
        qPauseTitle: 'How much pause between matches?',
        qPauseSubtitle: 'Turnaround buffer between rounds. Estimated end time updates live.',
        qRulesTitle: 'Indoor or Outdoor — which ruleset applies?',
        qRulesSubtitle: 'Outdoor tournaments generally follow SFV 2026/27 regulations.',
        qFormatTitle: 'Which playing format applies?',
        qFormatSubtitle: 'Choose players on pitch, max squad size, and officiating.',
        qScoresTitle: 'Show scores & standings publicly?',
        qScoresSubtitle: 'Can be changed anytime in the organizer workspace.',
        qPlayerListTitle: 'Do you require a player list from teams?',
        qPlayerListSubtitle: 'Player lists stay private to organizers. All Tournament data is automatically deleted three months after the Event ends.',
        qReviewTitle: 'Does this tournament schedule look right?',
        qReviewSubtitle: 'Review your choices and the auto-generated placeholder schedule (Team 1 – Team N).',
        customNumberLabel: 'Custom number',
        teamsPerGroupHint: 'Distribution',
        matchesSummaryHint: 'Live estimate',
        modeDescriptions: {
          GROUP_ONLY: 'Round-robin inside each group. Final standings directly after the group stage.',
          GROUP_AND_PLACEMENT: '1st Group A vs 1st Group B, 2nd vs 2nd, 3rd vs 3rd — every team gets a final match.',
          GROUP_AND_KNOCKOUT: 'Group stage followed by semifinals/quarterfinals and the Final.',
          GROUP_AND_KNOCKOUT_PLACEMENT: 'Full knockout plus loser brackets (e.g. Loser SF1–SF2, QF1–QF4, 5th & 7th place).',
        },
        presetDescriptions: {
          SFV_INDOOR_FUTSAL: 'Direct free kicks (except back-pass), ceiling hit → indirect halfway line, futsal ball.',
          SFV_INDOOR_HALL: 'Indirect free kicks, ceiling hit → indirect halfway line, kick-in.',
          SFV_OUTDOOR: 'Generally follows SFV Children & Youth Football Regulations 2026/27.',
          KINDERFUSSBALL: 'Age-appropriate children’s football rules, no offside.',
        },
        scoresPublicTitle: 'Show scores & standings publicly',
        scoresPublicDesc: 'Parents, spectators and TV display see live scores and tables.',
        scoresHiddenTitle: 'Hide scores',
        scoresHiddenDesc: 'Public pages and TV display show the schedule only — no goals or tables.',
        playerListMandatoryTitle: 'Player list mandatory',
        playerListMandatoryDesc: 'Coaches enter names, DOB & jersey # privately; speaker sees player names.',
        playerListNoneTitle: 'No player list required',
        playerListNoneDesc: 'No player data is collected for this tournament.',
        withRefereeTitle: 'With referee',
        withoutRefereeTitle: 'Without referee (Fairplay)',
        reviewEditBtn: 'Edit',
        matchesCountUnit: 'matches',
        teamsCountUnit: 'teams',
        fieldsCountUnit: 'fields',
        groupsCountUnit: 'groups',
        totalDurationLabel: 'Total duration',
        startTimeOpenBadge: 'Start time open',
        startTimeOpenHint: 'The start time stays open for now and will be placed via drag & drop in the Day Planner.',
        addToEventBtn: 'Add tournament',
        saveChangesBtn: 'Save changes',
        addAnotherTournamentBtn: '+ Add another tournament',
        continueToPlannerBtn: 'Continue to Day Planner →',
        qTournamentsTitle: 'Your tournaments for this event',
        qTournamentsSubtitle: 'Add as many age-group tournaments as you need. Next, drag and drop them onto your available days.',
        qPlannerTitle: 'Schedule tournaments onto days',
        qPlannerSubtitle: 'Drag each proportionally sized tournament block onto an available day slot. If tournaments don’t fit, edit any tournament directly.',
        removeTournamentBtn: 'Remove',
        editingTournamentBanner: 'Editing tournament',
        saveAndAddAnotherBtn: 'Save & Add Another',
        saveAndOpenPlannerBtn: 'Save & Open Day Planner →',
        tournamentSavedBanner: 'Saved! {count} tournament(s) in this event so far — configure the next one.',
        emptyTournamentsTitle: 'No tournaments created yet',
        emptyTournamentsDesc: 'Create your age-group tournaments (start times stay open initially), then drag and drop them onto your days in the Day Planner.',
        addFirstTournamentBtn: '+ Create First Tournament',
        unscheduledBanner: '{count} tournament(s) still have an open start time — drag and drop them onto your days in the Day Planner.',
        openPlannerBtn: 'Open Day Planner →',
        templateCardTitle: 'Use existing tournament as template',
        templateCardSubtitle: 'Copies all settings (teams, groups, fields, match duration, mode, ruleset) — just adjust e.g. category or strength level.',
        templateSelectLabel: 'Select template',
        applyTemplateBtn: 'Apply template',
        templateAppliedBanner: 'Template applied: "{name}". You can edit any setting directly below.',
        resetTemplateBtn: 'Start from scratch',
        backToReviewBtn: 'Back to Review',
        defaultBadge: 'Default',
        defaultsReviewHint: 'All properties (including defaults like fields, 2 min pause, player list, referee & public scores) can be edited directly inline below.',
        templateConfirmStepLabel: 'Confirm Template',
        templateConfirmTitle: 'Confirm Strength Level & Tournament Name',
        templateConfirmSubtitle: 'All other settings were copied from "{name}". Confirm the strength level and name before continuing to the overview.',
        confirmTemplateBtn: 'Confirm & Open Overview →',
      },
      planner: {
        unscheduledHeading: 'Unscheduled',
        unscheduledEmpty: 'All tournaments have been placed onto days.',
        dragHint: 'Drag and drop a tournament onto a day column (or pick a day below). Drop back here to unschedule.',
        timeLabel: 'Time',
        groupsShort: 'grp.',
        fieldsShort: 'fld.',
        dailyWindowLabel: 'Daily available window',
        scheduledCount: '{scheduled} of {total} scheduled',
        freeTimeLabel: 'Free: {time}',
        overflowBadge: 'Exceeds day window',
        overlapBadge: 'Overlaps',
        fitWarningBanner: 'At least one tournament overlaps or exceeds the available day window. Edit team count, match duration, or playing mode — or move it to another day.',
        allFitBanner: 'All scheduled tournaments fit cleanly within the available day slots.',
        placeOnDayLabel: 'Place on',
        unscheduleBtn: 'Unschedule',
        editBtn: 'Edit',
        lockedBadge: 'Published',
        editModalTitle: 'Edit tournament',
        durationChangeLabel: 'Calculated duration',
        saveEditBtn: 'Apply changes',
        dropHereHint: 'Drop here',
        earlierBtn: '−15 min',
        laterBtn: '+15 min',
      },
    },
  },
};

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
    incompletePlayersWarning: string;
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
    allStatuses: string; createdAt: string; prevPage: string; nextPage: string;
    appointConfirmTitle: string; appointConfirmBody: string; appointConfirmBtn: string;
    revokeConfirmTitle: string; revokeConfirmBody: string; revokeConfirmBtn: string;
    pilotInvitationTitle: string; pilotInvitationLoadFailed: string;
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
  profile: {
    title: string; subtitle: string; name: string; firstName: string; lastName: string;
    email: string; phone: string; defaultClub: string; notProvided: string;
    deleteAccount: string; signInRequired: string;
    editHeading: string; saveProfileBtn: string; profileSaved: string; profileSaveFailed: string;
  };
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
    missingDeadlineBadge: string;
    editRegistrationWindowBtn: string;
    extendDeadlineBtn: string;
    saveRegistrationWindowBtn: string;
    deadlineMustFollowOpening: string;
    openingTimeLocked: string;
    eventBasicsHeading: string;
    saveEventBasicsBtn: string;
    eventBasicsSaved: string;
    defaultEntryFeeLabel: string;
    deleteEventBtn: string;
    deleteEventConfirmTitle: string;
    deleteEventConfirmBody: string;
    unpublishEventBtn: string;
    unpublishEventConfirmTitle: string;
    unpublishEventConfirmBody: string;
    deleteTournamentBtn: string;
    deleteTournamentConfirmTitle: string;
    deleteTournamentConfirmBody: string;
    removeOrganizerConfirmTitle: string;
    removeOrganizerConfirmBody: string;
    removeSelfConfirmBody: string;
    rotateDeskConfirmTitle: string;
    rotateDeskConfirmBody: string;
    undoPaidBtn: string;
    resendCoachVerificationBtn: string;
    coachVerificationResent: string;
    cancelRegConfirmTitle: string;
    cancelRegConfirmBody: string;
    publishScheduleConfirmTitle: string;
    publishScheduleConfirmBody: string;
    forfeitMatchConfirmTitle: string;
    forfeitMatchConfirmBody: string;
    penaltyScoreLabel: string;
    matchStatusLabel: string;
    editPlayerListBtn: string;
    savePlayerListBtn: string;
    playerListSaved: string;
    addPlayerBtn: string;
    addManualTeamSubmitBtn: string;
    purgeConfirmPrompt: string;
    tabCancelledRegistrations: string;
    tabNoShowRegistrations: string;
    forfeitWinnerGoalsSuffix: string;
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
      incompletePlayersWarning: 'Bitte fülle Vorname, Nachname und Geburtsdatum für alle erfassten Spieler:innen aus (oder entferne unvollständige Zeilen), bevor du speicherst.',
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
      title: 'Platform Admin', subtitle: 'Pilotzugang und Benutzerrollen verwalten.', invitations: 'Piloteinladungen', users: 'Benutzer', email: 'E-Mail-Adresse', expiryDays: 'Gültig für (Tage)', sendInvitation: 'Einladung senden', acceptInvitation: 'Piloteinladung annehmen', revoke: 'Widerrufen', pending: 'Offen', accepted: 'Eingelöst', revoked: 'Widerrufen', expired: 'Abgelaufen', searchUsers: 'Benutzer suchen', assignAdmin: 'Zum Platform Admin ernennen', platformAdminRole: 'Platform Admin', eventRoles: 'Event-Rollen', organizerRole: 'Organisator', trainerRole: 'Trainer', trainerAsSubmitter: 'Anmeldende Person', trainerAsCoach: 'bestätigte Trainer-E-Mail', trainerAsBoth: 'Anmeldende Person und Trainer', pilotAccess: 'Darf Events erstellen', yes: 'Ja', no: 'Nein', loadFailed: 'Admin-Daten konnten nicht geladen werden.', sent: 'Einladung wurde versendet.', emptyInvitations: 'Noch keine Piloteinladungen.', emptyUsers: 'Keine Benutzer gefunden.', expiresAt: 'Gültig bis', invitedBy: 'Eingeladen von', emailVerification: 'E-Mail', verified: 'Bestätigt', unverified: 'Nicht bestätigt', accessRequired: 'Platform-Admin-Zugriff erforderlich.', pilotAccessRequired: 'Zum Erstellen eines Anlasses ist eine Piloteinladung erforderlich.', createEventAccess: 'Kann neue Turniere organisieren', bootstrapTitle: 'Initialen Admin sicher per IAM-geschütztem Bootstrap-Job ernennen.',
      allStatuses: 'Alle Status', createdAt: 'Erstellt am', prevPage: '← Zurück', nextPage: 'Weiter →',
      appointConfirmTitle: 'Platform Admin ernennen?',
      appointConfirmBody: 'Möchtest du {name} ({email}) dauerhaft zum Platform Admin ernennen? Diese Rolle gewährt vollen Zugriff auf Pilotzugänge und Benutzerkonten.',
      appointConfirmBtn: 'Zum Platform Admin ernennen',
      revokeConfirmTitle: 'Piloteinladung widerrufen?',
      revokeConfirmBody: 'Möchtest du die offene Piloteinladung für {email} widerrufen? Der Einladungslink wird sofort ungültig.',
      revokeConfirmBtn: 'Einladung widerrufen',
      pilotInvitationTitle: 'Piloteinladung',
      pilotInvitationLoadFailed: 'Piloteinladung konnte nicht geladen werden oder ist abgelaufen.',
    },
    accountDeletion: {
      title: 'Konto löschen', subtitle: 'Aktive Trainer- und Organisatorrollen zuerst übergeben.', requestButton: 'Löschung anfragen', cancelRequest: 'Löschanfrage abbrechen', impactHeading: 'Diese Rollen brauchen einen Nachfolger', noHandover: 'Für aktive Turniere ist keine Rollenübergabe erforderlich. Nach Bestätigung kannst du dein Konto sofort löschen.', activeUntilAccepted: 'Dein Konto bleibt aktiv und nutzbar, bis alle Nachfolger die Übernahme bestätigt haben. Vorher wird es weder deaktiviert noch gelöscht.', roleOrganizer: 'Organisator', roleTrainer: 'Trainer', successorEmail: 'E-Mail des Nachfolgers', pending: 'Bestätigung ausstehend', accepted: 'Übernahme bestätigt', emptyPending: 'Keine offene Löschanfrage.', loadFailed: 'Löschinformationen konnten nicht geladen werden.', requestFailed: 'Die Löschanfrage konnte nicht erstellt werden.', requestCreated: 'Nachfolger wurden benachrichtigt. Dein Konto bleibt aktiv, bis alle Übernahmen bestätigt sind.', acceptButton: 'Rolle übernehmen', acceptFailed: 'Die Rollenübernahme konnte nicht bestätigt werden.', acceptedFeedback: 'Rollenübernahme bestätigt.', deletionComplete: 'Das angefragte Konto wurde gelöscht. Du bleibst angemeldet.', selfDeletionComplete: 'Dein Konto wurde endgültig gelöscht und du wurdest abgemeldet.', confirmTitle: 'Konto endgültig löschen?', confirmBody: 'Das Konto und alle gespeicherten Trainer-Kader werden gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.', confirmButton: 'Konto löschen', cancelConfirm: 'Zurück', replaceButton: 'Nachfolger speichern', emailMismatch: 'Melde dich mit der E-Mail-Adresse an, an die die Übergabe geschickt wurde.', lastAdmin: 'Vor dem Löschen muss ein weiterer Platform Admin ernannt werden.', cancelledTournamentNote: 'Annullierte Turniere brauchen keine Übergabe. Ihre Daten werden drei Monate nach der Annullierung gelöscht.', signInRequired: 'Melde dich an, um die Rollenübergabe anzunehmen.', acceptancePrompt: 'Du wurdest gebeten, eine aktive Event-Rolle zu übernehmen. Prüfe, dass du mit der passenden E-Mail angemeldet bist, bevor du bestätigst.'
    },
    profile: {
      title: 'Profil', subtitle: 'Deine Kontaktdaten und Kontoeinstellungen.',
      name: 'Name', firstName: 'Vorname', lastName: 'Nachname',
      email: 'E-Mail-Adresse', phone: 'Telefonnummer', defaultClub: 'Standardverein',
      notProvided: 'Nicht angegeben', deleteAccount: 'Konto löschen',
      signInRequired: 'Melde dich an, um dein Profil anzusehen.',
      editHeading: 'Persönliche Angaben bearbeiten',
      saveProfileBtn: 'Profil speichern',
      profileSaved: 'Profil gespeichert.',
      profileSaveFailed: 'Profil konnte nicht gespeichert werden.',
    },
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
      missingDeadlineBadge: 'Anmeldefrist fehlt (Anmeldung geschlossen)',
      editRegistrationWindowBtn: 'Anmeldefrist bearbeiten',
      extendDeadlineBtn: 'Anmeldefrist verlängern',
      saveRegistrationWindowBtn: 'Anmeldefrist speichern',
      deadlineMustFollowOpening: 'Die Anmeldefrist muss nach dem Anmeldestart liegen.',
      openingTimeLocked: 'Der Anmeldestart kann nach seiner Öffnung nicht mehr geändert werden.',
      eventBasicsHeading: 'Anlass-Stammdaten',
      saveEventBasicsBtn: 'Stammdaten speichern',
      eventBasicsSaved: 'Stammdaten gespeichert.',
      defaultEntryFeeLabel: 'Standard-Turniereinsatz (CHF)',
      deleteEventBtn: 'Entwurf löschen',
      deleteEventConfirmTitle: 'Entwurf unwiderruflich löschen?',
      deleteEventConfirmBody: 'Möchtest du den privaten Anlass «{name}» inkl. aller enthaltenen Turniere endgültig löschen?',
      unpublishEventBtn: 'Auf Privat zurücksetzen',
      unpublishEventConfirmTitle: 'Veröffentlichung aufheben?',
      unpublishEventConfirmBody: 'Der Anlass «{name}» wird aus dem öffentlichen Verzeichnis entfernt und wieder in den Entwurfsmodus versetzt (nur möglich, solange 0 Anmeldungen vorliegen).',
      deleteTournamentBtn: 'Löschen',
      deleteTournamentConfirmTitle: 'Turnier löschen?',
      deleteTournamentConfirmBody: 'Möchtest du das Turnier «{name}» aus diesem Entwurf entfernen?',
      removeOrganizerConfirmTitle: 'Organisator entfernen?',
      removeOrganizerConfirmBody: 'Möchtest du {name} ({email}) als Co-Organisator dieses Anlasses entfernen?',
      removeSelfConfirmBody: 'Achtung: Du bist dabei, dich selbst als Organisator dieses Anlasses zu entfernen. Danach verlierst du sofort den Zugriff auf diesen Arbeitsbereich.',
      rotateDeskConfirmTitle: 'Neues Turniertisch-Passwort generieren?',
      rotateDeskConfirmBody: 'Alle aktuell angemeldeten Turniertisch- und Speaker-Geräte werden sofort abgemeldet und müssen das neue Passwort eingeben.',
      undoPaidBtn: 'Als unbezahlt markieren',
      resendCoachVerificationBtn: 'Bestätigung erneut senden',
      coachVerificationResent: 'Bestätigungs-E-Mail wurde erneut gesendet.',
      cancelRegConfirmTitle: 'Team-Anmeldung annullieren?',
      cancelRegConfirmBody: 'Möchtest du die Anmeldung von «{team}» wirklich annullieren? Das Team wird per E-Mail informiert.',
      publishScheduleConfirmTitle: 'Spielplan jetzt veröffentlichen?',
      publishScheduleConfirmBody: 'Mit der Veröffentlichung des Spielplans wird die Anmeldung für dieses Turnier automatisch geschlossen und das Turnierformat (Teams, Gruppen, Modus, Zeiten) fixiert.',
      forfeitMatchConfirmTitle: 'Spiel als Forfait werten?',
      forfeitMatchConfirmBody: 'Möchtest du die Partie {home} vs. {away} als Forfait für {side} werten? Das im Reglement hinterlegte Forfait-Resultat wird eingetragen.',
      penaltyScoreLabel: 'Penaltyschiessen',
      matchStatusLabel: 'Status',
      editPlayerListBtn: 'Spielerliste bearbeiten',
      savePlayerListBtn: 'Spielerliste speichern',
      playerListSaved: 'Spielerliste gespeichert',
      addPlayerBtn: '+ Spieler/in hinzufügen',
      addManualTeamSubmitBtn: 'Team hinzufügen',
      purgeConfirmPrompt: 'Alle privaten Spielerlisten dieses Anlasses werden unwiderruflich gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.',
      tabCancelledRegistrations: 'Annulliert',
      tabNoShowRegistrations: 'Nicht erschienen',
      forfeitWinnerGoalsSuffix: '(Tore Sieger)',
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
};

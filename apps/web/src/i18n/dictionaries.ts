import type {
  Locale,
  SfvCategory,
  SfvRegionalAssociation,
  StrengthLevel,
} from '@pitcheetah/shared/domain/types';

export interface Dictionary {
  appName: string;
  nav: {
    directory: string;
    desk: string;
    privacyPolicy: string;
    terms: string;
    tvDemo: string;
    demoMenu: string;
    openPublicLive: string;
    openTvDisplay: string;
    openScorekeeper: string;
    openSpeaker: string;
    resetDemo: string;
    signOutDesk: string;
    openMenu: string;
    closeMenu: string;
  };
  common: {
    backToDirectory: string;
    backToEvent: string;
    readFailed: string;
    loadingData: string;
    retry: string;
    actionFailed: string;
    backToTournament: string;
    close: string;
    cancel: string;
    field: string;
    allFields: string;
    allTeams: string;
    allCategories: string;
    category: string;
    allAssociations: string;
    regionalAssociation: string;
    allStatuses: string;
    searchPlaceholder: string;
    live: string;
    finished: string;
    scheduled: string;
    forfeit: string;
    openSpots: string;
    waitlist: string;
    closed: string;
    saved: string;
    printPdf: string;
    viewRegulations: string;
    viewLive: string;
    openTvView: string;
    withReferee: string;
    withoutReferee: string;
    playersCount: string;
    maxSquad: string;
    minPlay: string;
    minPause: string;
    pensShort: string;
    group: string;
    yes: string;
    no: string;
  };
  categories: Record<SfvCategory, string>;
  regionalAssociations: Record<SfvRegionalAssociation, string>;
  strengthLevels: Record<StrengthLevel, string>;
  stages: {
    GROUP: string;
    QUARTERFINAL: string;
    CONSOLATION_SEMI: string;
    SEMIFINAL: string;
    PLACEMENT: string;
    THIRD_PLACE: string;
    FINAL: string;
  };
  directory: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filters: string;
    emptyTitle: string;
    emptyDescription: string;
    clearFilters: string;
    spotsLeft: string;
    viewEvent: string;
    liveNowHeading: string;
    allTournamentsHeading: string;
    pastTournamentsHeading: string;
    viewStandings: string;
    viewSchedule: string;
    categoriesSelectedCount: string;
    allStrengthLevels: string;
    strengthLevelsSelectedCount: string;
    associationsSelectedCount: string;
    mapFilterHint: string;
    showAllAssociations: string;
    tournamentsShort: string;
    trainerAutoFilterNotice: string;
    showAllCategories: string;
    clearCategorySelection: string;
    onlyOpenRegistration: string;
    includeWaitlist: string;
    excludeWaitlist: string;
    includeCancelled: string;
    noUpcomingMatchingFilters: string;
  };
  event: {
    descriptionHeading: string;
    tournamentsHeading: string;
    regulationsCta: string;
    registrationNote: string;
    contactLabel: string;
  };
  publicTournament: {
    filterByTeam: string;
    registrationButton: string;
    registrationWaitlist: string;
    notFound: string;
    nextMatchEyebrow: string;
    nextMatchVs: string;
    tabMatches: string;
    tabStandings: string;
    tabRules: string;
    groupsHeading: string;
    standingsHiddenNotice: string;
    unresolvedTieNotice: string;
    regulationsFooterLink: string;
    scheduleNotPublished: string;
    noMatchesForTeam: string;
    tableHeaders: {
      pos: string;
      team: string;
      played: string;
      won: string;
      drawn: string;
      lost: string;
      goals: string;
      gd: string;
      pts: string;
    };
    bracketHeading: string;
    finalStandingsTitle: string;
    groupStandingsTitle: string;
    tieBadge: string;
    rankPlaceholder: string;
    winnerOf: string;
    loserOf: string;
  };
  regulations: {
    eyebrow: string;
    title: string;
    sectionOverview: string;
    sectionEventRules: string;
    sectionCategoryRules: string;
    overviewHeaders: {
      tournament: string;
      dateStart: string;
      format: string;
      playTime: string;
      entryFee: string;
    };
    eventRuleLabels: {
      shinGuards: string;
      oneTeamPerPlayer: string;
      maxCoaches: string;
      noSmoking: string;
      noFood: string;
      cancellation: string;
      liability: string;
      awards: string;
    };
    ruleLabels: {
      preset: string;
      offside: string;
      backPass: string;
      sidelines: string;
      substitutions: string;
      gkDistribution: string;
      goalZone: string;
      slidingTackles: string;
      freeKicks: string;
      restarts: string;
      ceilingHit: string;
      ballType: string;
      penalties: string;
      forfeit: string;
      yellowCard: string;
      redCard: string;
      sfvFormatLinkLabel: string;
    };
    ruleValues: {
      SFV_INDOOR_FUTSAL: string;
      SFV_INDOOR_HALL: string;
      SFV_OUTDOOR: string;
      KINDERFUSSBALL: string;
      KICK_IN: string;
      THROW_IN: string;
      DRIBBLE_IN: string;
      BOARDS_NO_OUT: string;
      FLYING: string;
      STOPPAGES: string;
      OWN_HALF_FIRST: string;
      ANYWHERE: string;
      OPPONENT_HALF_ONLY: string;
      FORBIDDEN: string;
      ALLOWED: string;
      DIRECT_EXCEPT_BACKPASS: string;
      ALL_INDIRECT: string;
      ALL_INDIRECT_5M: string;
      STANDARD: string;
      INDIRECT_FREE_KICK_HALFWAY: string;
      INDIRECT_FREE_KICK: string;
      NOT_APPLICABLE: string;
      FUTSAL: string;
      SIZE_3: string;
      SIZE_4: string;
      SIZE_5: string;
      WHOLE_TOURNAMENT: string;
      REST_OF_MATCH: string;
      SFV_FORMAT_DESC: string;
      SFV_OUTDOOR_GENERAL_NOTICE: string;
    };
  };
  tv: {
    liveNow: string;
    upNext: string;
    standingsTitle: string;
    qrCaption: string;
    slideMatches: string;
    slideStandings: string;
    autoRotating: string;
    paused: string;
    exitTv: string;
    noLiveMatches: string;
  };
  desk: {
    loginTitle: string;
    loginSubtitle: string;
    eventCodeLabel: string;
    passwordLabel: string;
    modeLabel: string;
    modeScorekeeper: string;
    modeSpeaker: string;
    signIn: string;
    invalidCredentials: string;
    scorekeeperBadge: string;
    speakerBadge: string;
    activeTournament: string;
    viewStandings: string;
    standingsDrawerTitle: string;
    filterActiveNext: string;
    filterAll: string;
    filterFinished: string;
    pinnedSection: string;
    otherMatchesSection: string;
    startMatch: string;
    finishMatch: string;
    reopenEdit: string;
    roundLabel: string;
    startAllMatches: string;
    endRoundNext: string;
    allMatchesDoneHint: string;
    finishAllBeforeAdvance: string;
    tournamentCompleteTitle: string;
    tournamentCompleteSubtitle: string;
    noMatchOnField: string;
    noNextMatchOnField: string;
    speakerNowPlaying: string;
    speakerNextOnField: string;
    speakerTabMatches: string;
    speakerTabStandings: string;
    speakerFilterAll: string;
    speakerFilterPast: string;
    speakerFilterUpcoming: string;
    penaltyRowLabel: string;
    penaltyValidationError: string;
    tieWarningBanner: string;
    speakerLiveZone: string;
    speakerUpNextZone: string;
    speakerFinishedZone: string;
    speakerScoresHiddenNote: string;
    speakerRosterHintOn: string;
    speakerRosterHintOff: string;
    speakerRosterDrawerTitle: string;
    speakerRosterPrivacyNote: string;
    speakerNoPlayers: string;
    jerseyHeader: string;
    playerNameHeader: string;
  };
  auth: {
    eyebrow: string;
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    forgotPasswordTitle: string;
    forgotPasswordSubtitle: string;
    forgotPasswordBtn: string;
    backToLoginBtn: string;
    sendResetBtn: string;
    resetSentInfo: string;
    resetError: string;
    pendingBtn: string;
    defaultClubLabel: string;
    phoneOptionalLabel: string;
    firstNameLabel: string;
    lastNameLabel: string;
    firstNamePlaceholder: string;
    lastNamePlaceholder: string;
    personalNameHint: string;
    confirmPasswordLabel: string;
    passwordsMismatch: string;
    passwordMinHint: string;
    passwordPolicyError: string;
    passwordStrengthLabel: string;
    passwordStrength: {
      weak: string;
      fair: string;
      good: string;
      strong: string;
      very_strong: string;
    };
    passwordTip: string;
    passwordHelp: string;
    passwordRemaining: string;
    showPassword: string;
    hidePassword: string;
    passwordIssues: {
      too_short: string;
      too_long: string;
      low_variety: string;
      sequential_pattern: string;
      common_password: string;
      contains_personal_info: string;
    };
    verificationEmailNote: string;
    noAccountPrompt: string;
    goToRegisterLink: string;
    hasAccountPrompt: string;
    goToLoginLink: string;
    benefitsSectionTitle: string;
    trainerBenefitsTitle: string;
    trainerBenefitsBadge: string;
    organizerBenefitsTitle: string;
    organizerBenefitsBadge: string;
    organizerBenefit1Title: string;
    organizerBenefit1Desc: string;
    organizerBenefit2Title: string;
    organizerBenefit2Desc: string;
    organizerBenefit3Title: string;
    organizerBenefit3Desc: string;
  };
}

export const de: Dictionary = {
  appName: 'Pitcheetah',
  nav: {
    directory: 'Turniere',
    desk: 'Turnierleitung',
    privacyPolicy: 'Datenschutzerklärung',
    terms: 'AGB',
    tvDemo: 'TV-Ansicht',
    demoMenu: 'Prototyp-Rollen',
    openPublicLive: 'Öffentlich Live (Mobile)',
    openTvDisplay: 'Hallen-TV Ansicht',
    openScorekeeper: 'Resultatdienst (Scorekeeper)',
    openSpeaker: 'Speaker / Ansager (Read-Only)',
    resetDemo: 'Demo-Daten zurücksetzen',
    signOutDesk: 'Abmelden',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schliessen',
  },
  common: {
    backToDirectory: 'Alle Turniere',
    backToEvent: 'Zurück zum Anlass',
    readFailed: 'Daten konnten nicht geladen werden.',
    loadingData: 'Daten werden geladen…',
    retry: 'Erneut versuchen',
    actionFailed: 'Die Aktion ist fehlgeschlagen.',
    backToTournament: 'Zurück zum Turnier',
    close: 'Schliessen',
    cancel: 'Abbrechen',
    field: 'Feld',
    allFields: 'Alle Felder',
    allTeams: 'Alle Teams',
    allCategories: 'Alle Kategorien',
    category: 'Kategorie',
    allAssociations: 'Alle Regionalverbände',
    regionalAssociation: 'Regionalverband',
    allStatuses: 'Alle Status',
    searchPlaceholder: 'Anlass, Verein oder Ort suchen…',
    live: 'Live',
    finished: 'Beendet',
    scheduled: 'Geplant',
    forfeit: 'Forfait',
    openSpots: 'Plätze frei',
    waitlist: 'Warteliste',
    closed: 'Geschlossen',
    saved: 'Gespeichert',
    printPdf: 'Drucken / PDF',
    viewRegulations: 'Turnierreglement / PDF',
    viewLive: 'Live-Spielplan',
    openTvView: 'TV-Ansicht',
    withReferee: 'Mit Schiedsrichter',
    withoutReferee: 'Ohne Schiedsrichter',
    playersCount: 'Spielform',
    maxSquad: 'Max. Kader',
    minPlay: 'Min. Spielzeit',
    minPause: 'Min. Pause',
    pensShort: 'n.P.',
    group: 'Gruppe',
    yes: 'Ja',
    no: 'Nein',
  },
  categories: {
    JUNIOREN_G: 'Junioren G',
    JUNIOREN_F: 'Junioren F',
    JUNIOREN_E: 'Junioren E',
    JUNIOREN_D7: 'Junioren D7',
    JUNIOREN_D9: 'Junioren D9',
    JUNIOREN_C: 'Junioren C',
    JUNIOREN_B: 'Junioren B',
    JUNIOREN_A: 'Junioren A',
    JUNIORINNEN_FF7: 'Juniorinnen FF-7',
    JUNIORINNEN_FF9: 'Juniorinnen FF-9',
    JUNIORINNEN_FF11: 'Juniorinnen FF-11',
    JUNIORINNEN_FF14: 'Juniorinnen FF-14',
    JUNIORINNEN_FF17: 'Juniorinnen FF-17',
    JUNIORINNEN_FF21: 'Juniorinnen FF-21',
  },
  regionalAssociations: {
    ACGF: 'ACGF — Genf (Association Cantonale Genevoise)',
    ACVF: 'ACVF — Waadt (Association Cantonale Vaudoise)',
    AFF: 'AFF-FFV — Freiburger Fussballverband',
    AFV: 'AFV — Aargauischer Fussballverband',
    ANF: 'ANF — Neuenburg (Association Neuchâteloise)',
    AVF: 'AVF-WFV — Walliser Fussballverband',
    FTC: 'FTC — Tessin (Federazione Ticinese di Calcio)',
    FVBJ: 'FVBJ — Fussballverband Bern/Jura',
    FVNWS: 'FVNWS — Fussballverband Nordwestschweiz',
    FVRZ: 'FVRZ — Fussballverband Region Zürich',
    IFV: 'IFV — Innerschweizerischer Fussballverband',
    OFV: 'OFV — Ostschweizer Fussballverband',
    SOFV: 'SOFV — Solothurner Fussballverband',
  },
  strengthLevels: {
    PROMOTION: 'Promotion',
    LEVEL_1: '1. Stärkeklasse',
    LEVEL_2: '2. Stärkeklasse',
    LEVEL_3: '3. Stärkeklasse',
    OPEN: 'offen',
  },
  stages: {
    GROUP: 'Gruppenphase',
    QUARTERFINAL: 'Viertelfinal',
    CONSOLATION_SEMI: 'Verlierer-Halbfinal',
    SEMIFINAL: 'Halbfinal',
    PLACEMENT: 'Platzierungsspiel',
    THIRD_PLACE: 'Spiel um Platz 3',
    FINAL: 'Final',
  },
  directory: {
    eyebrow: 'Öffentliches Turnierverzeichnis',
    title: 'Fussballturniere',
    subtitle: 'Live-Spielpläne, Felder, Tabellen und Turnierreglemente.',
    filters: 'Filter',
    emptyTitle: 'Keine passenden Turniere gefunden',
    emptyDescription: 'Passe Suchbegriff oder Filter an, um weitere Anlässe zu sehen.',
    clearFilters: 'Filter zurücksetzen',
    spotsLeft: 'Plätze frei',
    viewEvent: 'Anlass öffnen',
    liveNowHeading: 'Jetzt Live',
    allTournamentsHeading: 'Kommende Turniere',
    pastTournamentsHeading: 'Vergangene Turniere',
    viewStandings: 'Rangliste',
    viewSchedule: 'Spielplan',
    categoriesSelectedCount: '{count} Kategorien',
    allStrengthLevels: 'Alle Stärkeklassen',
    strengthLevelsSelectedCount: '{count} Stärkeklassen',
    associationsSelectedCount: '{count} Regionalverbände',
    mapFilterHint: 'Verband auf der Karte anklicken, um ihn ein- oder auszublenden',
    showAllAssociations: 'Alle Verbände anzeigen',
    tournamentsShort: 'Turniere',
    trainerAutoFilterNotice: 'Gefiltert nach deinen Trainer-Teams ({categories})',
    showAllCategories: 'Alle Kategorien anzeigen',
    clearCategorySelection: 'Auswahl leeren',
    onlyOpenRegistration: 'Nur Anmeldung offen',
    includeWaitlist: 'Warteliste anzeigen',
    excludeWaitlist: 'Ohne Warteliste',
    includeCancelled: 'Abgesagte anzeigen',
    noUpcomingMatchingFilters: 'Keine kommenden Turniere entsprechen diesen Anmeldefiltern.',
  },
  event: {
    descriptionHeading: 'Über den Anlass',
    tournamentsHeading: 'Turniere am Anlass',
    regulationsCta: 'Turnierreglement & PDF öffnen',
    registrationNote: 'Anmeldung & Helfer-Schichten folgen in Prototyp-Slice 2.',
    contactLabel: 'Kontakt OK',
  },
  publicTournament: {
    filterByTeam: 'Mein Team filtern',
    registrationButton: 'Team anmelden',
    registrationWaitlist: 'Für Warteliste anmelden',
    notFound: 'Turnier nicht gefunden',
    nextMatchEyebrow: 'Nächstes Spiel',
    nextMatchVs: 'gegen',
    tabMatches: 'Spielplan',
    tabStandings: 'Rangliste',
    tabRules: 'Turnierreglement',
    groupsHeading: 'Gruppen',
    standingsHiddenNotice: 'Resultate und Ranglisten sind für diese Kategorie durch den Veranstalter ausgeblendet.',
    unresolvedTieNotice: 'Punkt- und torgleich nach allen Kriterien — endgültige Reihenfolge wird durch die Turnierleitung festgelegt.',
    regulationsFooterLink: 'Turnierreglement anzeigen / als PDF drucken',
    scheduleNotPublished: 'Der Spielplan ist noch nicht veröffentlicht.',
    noMatchesForTeam: 'Keine Spiele für das gewählte Team gefunden.',
    tableHeaders: {
      pos: '#',
      team: 'Team',
      played: 'Sp',
      won: 'S',
      drawn: 'U',
      lost: 'N',
      goals: 'Tore',
      gd: 'Diff',
      pts: 'Pkt',
    },
    bracketHeading: 'Final- & Platzierungsspiele',
    finalStandingsTitle: 'Schlussrangliste',
    groupStandingsTitle: 'Rangliste nach Gruppenphase',
    tieBadge: 'Gleichstand',
    rankPlaceholder: '{rank}. Gruppe {group}',
    winnerOf: 'Sieger {match}',
    loserOf: 'Verlierer {match}',
  },
  regulations: {
    eyebrow: 'Offizielles Dokument',
    title: 'Ablauf und Turnierreglement',
    sectionOverview: '1. Ablauf Turnier (Übersicht)',
    sectionEventRules: '2. Allgemeine Turnierweisungen',
    sectionCategoryRules: '3. Spielregeln nach Kategorie',
    overviewHeaders: {
      tournament: 'Turnier / Kategorie',
      dateStart: 'Datum & Start',
      format: 'Spielform & Kader',
      playTime: 'Spielzeit',
      entryFee: 'Einsatz',
    },
    eventRuleLabels: {
      shinGuards: 'Schienbeinschoner obligatorisch',
      oneTeamPerPlayer: 'Ein Spieler pro Kategorie / Team',
      maxCoaches: 'Max. Betreuer auf Spielerbank',
      noSmoking: 'Rauchverbot in der Anlage / Halle',
      noFood: 'Keine Esswaren/Getränke im Spielbereich',
      cancellation: 'Abmeldung / Fernbleiben',
      liability: 'Haftung & Versicherung',
      awards: 'Auszeichnungen',
    },
    ruleLabels: {
      preset: 'Regel-Vorlage',
      offside: 'Abseitsregel',
      backPass: 'Rückpassregel',
      sidelines: 'Seitenlinie / Aus',
      substitutions: 'Auswechslungen',
      gkDistribution: 'Torabwurf / Abschlag',
      goalZone: 'Torschuss-Zone',
      slidingTackles: 'Sliding Tackling / Grätschen',
      freeKicks: 'Freistösse',
      restarts: 'Anstoss & Corner',
      ceilingHit: 'Schuss an die Hallendecke',
      ballType: 'Balltyp',
      penalties: 'Penaltyschiessen (Schützen)',
      forfeit: 'Forfait-Wertung',
      yellowCard: 'Zeitstrafe / Gelbe Karte',
      redCard: 'Rote Karte / Ausschluss',
      sfvFormatLinkLabel: 'SFV Ausführungsbestimmungen 2026/27 (PDF)',
    },
    ruleValues: {
      SFV_INDOOR_FUTSAL: 'Futsal (Indoor)',
      SFV_INDOOR_HALL: 'Hallenfussball (Indoor)',
      SFV_OUTDOOR: 'SFV Feldfussball (Outdoor)',
      KINDERFUSSBALL: 'Kinderfussball (G/F)',
      KICK_IN: 'Einkick (flach mit dem Fuss)',
      THROW_IN: 'Einwurf',
      DRIBBLE_IN: 'Eindribbeln / Einkick',
      BOARDS_NO_OUT: 'Mit Bande (kein Seitenaus)',
      FLYING: 'Fliegend',
      STOPPAGES: 'Bei Spielunterbruch',
      OWN_HALF_FIRST: 'Muss zuerst eigene Hälfte berühren',
      ANYWHERE: 'Über die Mittellinie erlaubt',
      OPPONENT_HALF_ONLY: 'Nur aus gegnerischer Platzhälfte',
      FORBIDDEN: 'Verboten (Foul)',
      ALLOWED: 'Erlaubt',
      DIRECT_EXCEPT_BACKPASS: 'Direkt (ausser Rückpass)',
      ALL_INDIRECT: 'Indirekt',
      ALL_INDIRECT_5M: 'Alle indirekt (Abstand 5 m)',
      STANDARD: 'Gemäss SFV-Standard (direkt/indirekt)',
      INDIRECT_FREE_KICK_HALFWAY: 'Indirekter Freistoss auf der Mittellinie',
      INDIRECT_FREE_KICK: 'Indirekter Freistoss (Berührungsort)',
      NOT_APPLICABLE: 'Nicht zutreffend (Outdoor)',
      FUTSAL: 'Futsal-Ball',
      SIZE_3: 'Grösse 3',
      SIZE_4: 'Grösse 4',
      SIZE_5: 'Grösse 5',
      WHOLE_TOURNAMENT: 'Ausschluss für das ganze Turnier',
      REST_OF_MATCH: 'Ausschluss für das laufende Spiel',
      SFV_FORMAT_DESC: 'SFV (Outdoorturnier gemäss Ausführungsbestimmungen 2026/27)',
      SFV_OUTDOOR_GENERAL_NOTICE: 'Für dieses Outdoor-Turnier gelten generell die offiziellen SFV Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27 (mit den untenstehenden turnierspezifischen Angaben).',
    },
  },
  tv: {
    liveNow: 'Jetzt live',
    upNext: 'Als Nächstes',
    standingsTitle: 'Live-Rangliste',
    qrCaption: 'Live-Spielplan aufs Handy',
    slideMatches: 'Spiele',
    slideStandings: 'Rangliste',
    autoRotating: 'Auto-Wechsel',
    paused: 'Pausiert',
    exitTv: 'TV beenden',
    noLiveMatches: 'Aktuell kein Spiel im Gange — nächste Spiele unten.',
  },
  desk: {
    loginTitle: 'Turnierleitung — Shared Desk Login',
    loginSubtitle: 'Gemeinsamer Anlass-Zugang für den Club-Laptop (Resultatdienst & Speaker).',
    eventCodeLabel: 'Anlass-Code',
    passwordLabel: 'Desk-Passwort',
    modeLabel: 'Ansicht starten',
    modeScorekeeper: 'Resultatdienst (Schreiben)',
    modeSpeaker: 'Speaker / Ansager (Nur Lesen)',
    signIn: 'Anmelden',
    invalidCredentials: 'Anlass-Code oder Desk-Passwort ungültig.',
    scorekeeperBadge: 'RESULTATDIENST',
    speakerBadge: 'NUR LESEN · SPEAKER',
    activeTournament: 'Aktives Turnier',
    viewStandings: 'Rangliste einblenden',
    standingsDrawerTitle: 'Live-Rangliste',
    filterActiveNext: 'Aktiv & Nächste',
    filterAll: 'Alle Spiele',
    filterFinished: 'Beendet',
    pinnedSection: 'Aktiv & Als Nächstes',
    otherMatchesSection: 'Weitere Spiele',
    startMatch: 'Starten',
    finishMatch: 'Beenden',
    reopenEdit: 'Korrigieren',
    roundLabel: 'Runde {current} / {total}',
    startAllMatches: 'Alle Spiele starten',
    endRoundNext: 'Runde beenden → Nächste Runde',
    allMatchesDoneHint: 'Alle Spiele dieser Runde sind beendet. Bereit für die nächste Runde.',
    finishAllBeforeAdvance: 'Zuerst alle Spiele dieser Runde beenden',
    tournamentCompleteTitle: 'Turnier abgeschlossen',
    tournamentCompleteSubtitle: 'Alle Runden und Spiele wurden beendet.',
    noMatchOnField: 'Kein Spiel in dieser Runde',
    noNextMatchOnField: 'Kein weiteres Spiel auf diesem Feld',
    speakerNowPlaying: 'Aktuelles Spiel',
    speakerNextOnField: 'Nächstes Spiel auf diesem Feld',
    speakerTabMatches: 'Alle Spiele (Vergangen & Kommend)',
    speakerTabStandings: 'Rangliste',
    speakerFilterAll: 'Alle',
    speakerFilterPast: 'Vergangene Resultate',
    speakerFilterUpcoming: 'Kommende Spiele',
    penaltyRowLabel: 'Penaltyschiessen (Entscheidung)',
    penaltyValidationError: 'Unentschieden in Final-/Platzierungsspiel: Bitte eindeutiges Penalty-Resultat erfassen.',
    tieWarningBanner: 'Unentschiedene Punkt-/Torgleichheit in einer abgeschlossenen Gruppe: Organisator muss Reihenfolge manuell festlegen.',
    speakerLiveZone: 'Aktuell laufende Spiele',
    speakerUpNextZone: 'Nächste Spiele — Teams aufrufen',
    speakerFinishedZone: 'Letzte Resultate',
    speakerScoresHiddenNote: 'Hinweis: Resultate sind öffentlich ausgeblendet — bitte nicht durchsagen.',
    speakerRosterHintOn: 'Team anklicken, um die Spielerliste für die Durchsage anzuzeigen (ohne Geburtsdaten).',
    speakerRosterHintOff: 'Für dieses Turnier wird keine Spielerliste geführt.',
    speakerRosterDrawerTitle: 'Kader für Durchsage',
    speakerRosterPrivacyNote: 'Datenschutz: Nur Rückennummern und Namen sichtbar — Geburtsdaten bleiben strikt beim Organisator.',
    speakerNoPlayers: 'Kein Kader hinterlegt.',
    jerseyHeader: 'Nr.',
    playerNameHeader: 'Spieler/in',
  },
  auth: {
    eyebrow: 'Pitcheetah-Konto',
    loginTitle: 'Anmelden',
    loginSubtitle:
      'Ein Konto für Trainer und Organisatoren — Turniere verwalten, Teams anmelden und Kader pflegen.',
    registerTitle: 'Konto erstellen',
    registerSubtitle:
      'Kostenlos registrieren — ein einziges Pitcheetah-Konto für Trainer- und Organisator-Aufgaben.',
    forgotPasswordTitle: 'Passwort zurücksetzen',
    forgotPasswordSubtitle:
      'Gib deine E-Mail-Adresse ein — wir senden dir einen Link zum Zurücksetzen.',
    forgotPasswordBtn: 'Passwort vergessen?',
    backToLoginBtn: 'Zurück zur Anmeldung',
    sendResetBtn: 'Link zum Zurücksetzen senden',
    resetSentInfo:
      'Falls ein Konto mit dieser E-Mail existiert, wurde ein Link zum Zurücksetzen des Passworts gesendet.',
    resetError: 'Anfrage konnte nicht verarbeitet werden.',
    pendingBtn: 'Bitte warten…',
    defaultClubLabel: 'Standard-Verein (optional)',
    phoneOptionalLabel: 'Telefonnummer (optional)',
    firstNameLabel: 'Vorname',
    lastNameLabel: 'Nachname',
    firstNamePlaceholder: 'Sandra',
    lastNamePlaceholder: 'Moser',
    personalNameHint:
      'Bitte gib deinen persönlichen Vor- und Nachnamen an (nicht den Vereinsnamen — dieser gehört ins Feld «Standard-Verein»).',
    confirmPasswordLabel: 'Passwort bestätigen',
    passwordsMismatch: 'Die beiden Passwörter stimmen nicht überein.',
    passwordMinHint: 'mind. 15 Zeichen',
    passwordPolicyError:
      'Das Passwort erfüllt noch nicht die Sicherheitsanforderungen (mind. 15 Zeichen, keine einfachen Muster, kein Name/E-Mail).',
    passwordStrengthLabel: 'Passwort-Stärke',
    passwordStrength: {
      weak: 'Schwach',
      fair: 'Okay',
      good: 'Gut',
      strong: 'Stark',
      very_strong: 'Sehr stark',
    },
    passwordTip:
      'Tipp: Eine Passphrase aus 3–4 Wörtern (z. B. «gruener rasen am sonntag») ist sicher und leicht zu merken. Leerzeichen und alle Zeichen sind erlaubt.',
    passwordHelp: 'Mindestens 15 Zeichen — Gross-/Kleinschreibung, Zahlen oder Sonderzeichen sind nicht nötig.',
    passwordRemaining: 'Noch {count} Zeichen bis zum Minimum',
    showPassword: 'Passwort anzeigen',
    hidePassword: 'Passwort verbergen',
    passwordIssues: {
      too_short: 'Das Passwort muss mindestens 15 Zeichen lang sein.',
      too_long: 'Das Passwort darf höchstens 128 Zeichen lang sein.',
      low_variety:
        'Zu wenige verschiedene oder zu oft wiederholte Zeichen.',
      sequential_pattern:
        'Bitte keine einfachen Zahlen-, Alphabet- oder Tastaturfolgen.',
      common_password: 'Dieses Passwort ist zu häufig und leicht erratbar.',
      contains_personal_info:
        'Das Passwort darf weder deinen Namen, deine E-Mail noch «Pitcheetah» enthalten.',
    },
    verificationEmailNote:
      'Nach der Registrierung senden wir dir einen Bestätigungslink per E-Mail.',
    noAccountPrompt: 'Noch kein Pitcheetah-Konto?',
    goToRegisterLink: 'Jetzt registrieren & Vorteile ansehen',
    hasAccountPrompt: 'Bereits ein Pitcheetah-Konto?',
    goToLoginLink: 'Zur Anmeldung',
    benefitsSectionTitle: 'Ein Konto — Vorteile für beide Rollen',
    trainerBenefitsTitle: 'Vorteile für Trainer',
    trainerBenefitsBadge: 'Trainer',
    organizerBenefitsTitle: 'Vorteile für Organisatoren',
    organizerBenefitsBadge: 'Organisator',
    organizerBenefit1Title: 'Geführter Turnier-Assistent & SFV-Reglement',
    organizerBenefit1Desc:
      'Erstelle Alterskategorien, Gruppen, Felder und Spielmodi in Minuten — inkl. fertigem Turnierreglement als PDF.',
    organizerBenefit2Title: 'Drag-&-Drop-Tagesplaner & Spielplan-Generator',
    organizerBenefit2Desc:
      'Plane alle Turniere proportional auf Hallen- oder Rasentage mit sofortiger Dauer-, Pausen- und Spielzeitprüfung.',
    organizerBenefit3Title: 'Anmeldungen, Spielerlisten & Matchday-Desk zentral',
    organizerBenefit3Desc:
      'Verwalte Wartelisten, Zahlungen, private Spielerlisten mit Jahrgangsprüfung sowie Hallen-TV und Resultatdienst an einem Ort.',
  },
};


export const DICTIONARIES: Record<Locale, Dictionary> = { de };

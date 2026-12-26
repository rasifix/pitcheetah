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

export const fr: Dictionary = {
  appName: 'Pitcheetah',
  nav: {
    directory: 'Tournois',
    desk: 'Table de tournoi',
    privacyPolicy: 'Politique de confidentialité',
    terms: 'Conditions d’utilisation',
    tvDemo: 'Vue TV',
    demoMenu: 'Rôles prototype',
    openPublicLive: 'Public Live (Mobile)',
    openTvDisplay: 'Affichage TV salle',
    openScorekeeper: 'Saisie des scores',
    openSpeaker: 'Speaker (Lecture seule)',
    resetDemo: 'Réinitialiser la démo',
    signOutDesk: 'Déconnexion',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },
  common: {
    backToDirectory: 'Tous les tournois',
    backToEvent: "Retour à l'événement",
    readFailed: 'Impossible de charger les données.',
    loadingData: 'Chargement des données…',
    retry: 'Réessayer',
    actionFailed: 'L’action a échoué.',
    backToTournament: 'Retour au tournoi',
    close: 'Fermer',
    field: 'Terrain',
    allFields: 'Tous les terrains',
    allTeams: 'Toutes les équipes',
    allCategories: 'Toutes les catégories',
    category: 'Catégorie',
    allAssociations: 'Toutes les associations régionales',
    regionalAssociation: 'Association régionale',
    allStatuses: 'Tous les statuts',
    searchPlaceholder: 'Rechercher un événement, club ou lieu…',
    live: 'En direct',
    finished: 'Terminé',
    scheduled: 'Prévu',
    forfeit: 'Forfait',
    openSpots: 'Places libres',
    waitlist: "Liste d'attente",
    closed: 'Fermé',
    saved: 'Enregistré',
    printPdf: 'Imprimer / PDF',
    viewRegulations: 'Règlement du tournoi / PDF',
    viewLive: 'Programme live',
    openTvView: 'Vue TV',
    withReferee: 'Avec arbitre',
    withoutReferee: 'Sans arbitre',
    playersCount: 'Format',
    maxSquad: 'Effectif max.',
    minPlay: 'min de jeu',
    minPause: 'min de pause',
    pensShort: 't.a.b.',
    group: 'Groupe',
    yes: 'Oui',
    no: 'Non',
  },
  categories: {
    JUNIOREN_G: 'Juniors G',
    JUNIOREN_F: 'Juniors F',
    JUNIOREN_E: 'Juniors E',
    JUNIOREN_D7: 'Juniors D7',
    JUNIOREN_D9: 'Juniors D9',
    JUNIOREN_C: 'Juniors C',
    JUNIOREN_B: 'Juniors B',
    JUNIOREN_A: 'Juniors A',
    JUNIORINNEN_FF7: 'Juniores FF-7',
    JUNIORINNEN_FF9: 'Juniores FF-9',
    JUNIORINNEN_FF11: 'Juniores FF-11',
    JUNIORINNEN_FF14: 'Juniores FF-14',
    JUNIORINNEN_FF17: 'Juniores FF-17',
    JUNIORINNEN_FF21: 'Juniores FF-21',
  },
  regionalAssociations: {
    ACGF: 'ACGF — Association Cantonale Genevoise de Football',
    ACVF: 'ACVF — Association Cantonale Vaudoise de Football',
    AFF: 'AFF-FFV — Association Fribourgeoise de Football',
    AFV: 'AFV — Association Argovienne de Football',
    ANF: 'ANF — Association Neuchâteloise de Football',
    AVF: 'AVF-WFV — Association Valaisanne de Football',
    FTC: 'FTC — Federazione Ticinese di Calcio',
    FVBJ: 'FVBJ — Association de Football Berne/Jura',
    FVNWS: 'FVNWS — Association de Football du Nord-Ouest',
    FVRZ: 'FVRZ — Association de Football de la Région Zurich',
    IFV: 'IFV — Association de Football de Suisse Centrale',
    OFV: 'OFV — Association de Football de Suisse Orientale',
    SOFV: 'SOFV — Association Soleuroise de Football',
  },
  strengthLevels: {
    PROMOTION: 'Promotion',
    LEVEL_1: '1er degré',
    LEVEL_2: '2e degré',
    LEVEL_3: '3e degré',
    OPEN: 'ouvert',
  },
  stages: {
    GROUP: 'Phase de groupes',
    QUARTERFINAL: 'Quart de finale',
    CONSOLATION_SEMI: 'Demi-finale des perdants',
    SEMIFINAL: 'Demi-finale',
    PLACEMENT: 'Match de classement',
    THIRD_PLACE: 'Match pour la 3e place',
    FINAL: 'Finale',
  },
  directory: {
    eyebrow: 'Répertoire public des tournois',
    title: 'Tournois de football',
    subtitle: 'Horaires en direct, terrains, classements et règlements.',
    filters: 'Filtres',
    emptyTitle: 'Aucun tournoi correspondant',
    emptyDescription: 'Ajustez votre recherche ou vos filtres pour voir plus de tournois.',
    clearFilters: 'Réinitialiser les filtres',
    spotsLeft: 'places libres',
    viewEvent: "Voir l'événement",
    liveNowHeading: 'En direct maintenant',
    allTournamentsHeading: 'Tournois à venir',
    pastTournamentsHeading: 'Tournois terminés',
    viewStandings: 'Classement',
    viewSchedule: 'Horaire',
    categoriesSelectedCount: '{count} catégories',
    allStrengthLevels: 'Tous les niveaux',
    strengthLevelsSelectedCount: '{count} niveaux',
    associationsSelectedCount: '{count} associations',
    mapFilterHint: 'Cliquez sur une association sur la carte pour filtrer',
    showAllAssociations: 'Toutes les associations',
    tournamentsShort: 'tournois',
    trainerAutoFilterNotice: 'Filtré selon tes équipes d’entraîneur ({categories})',
    showAllCategories: 'Afficher toutes les catégories',
    clearCategorySelection: 'Effacer la sélection',
    onlyOpenRegistration: 'Inscriptions ouvertes uniquement',
    includeWaitlist: 'Inclure liste d’attente',
    includeCancelled: 'Afficher annulés',
    noUpcomingMatchingFilters: 'Aucun tournoi à venir ne correspond à ces filtres d’inscription.',
  },
  event: {
    descriptionHeading: 'À propos de l’événement',
    tournamentsHeading: "Tournois de l'événement",
    regulationsCta: 'Voir le règlement & PDF',
    registrationNote: 'Inscriptions et planification des bénévoles arrivent dans la phase 2.',
    contactLabel: 'Contact organisation',
  },
  publicTournament: {
    filterByTeam: 'Filtrer mon équipe',
    registrationButton: 'Inscrire une équipe',
    registrationWaitlist: "S'inscrire sur la liste d'attente",
    notFound: 'Tournoi introuvable',
    nextMatchEyebrow: 'Prochain match',
    nextMatchVs: 'contre',
    tabMatches: 'Matchs & Horaire',
    tabStandings: 'Classement',
    tabRules: 'Règlement',
    groupsHeading: 'Groupes',
    standingsHiddenNotice: "Les scores et classements sont masqués par l'organisateur pour cette catégorie.",
    unresolvedTieNotice: "Égalité parfaite selon tous les critères — l'ordre final sera défini par l'organisateur.",
    regulationsFooterLink: 'Consulter le règlement / imprimer en PDF',
    scheduleNotPublished: "Le programme n'est pas encore publié.",
    noMatchesForTeam: 'Aucun match trouvé pour cette équipe.',
    tableHeaders: {
      pos: '#',
      team: 'Équipe',
      played: 'J',
      won: 'G',
      drawn: 'N',
      lost: 'P',
      goals: 'Buts',
      gd: 'Diff',
      pts: 'Pts',
    },
    bracketHeading: 'Phases finales & classement',
    finalStandingsTitle: 'Classement final',
    groupStandingsTitle: 'Classement phase de groupes',
    rankPlaceholder: '{rank}e Groupe {group}',
    winnerOf: 'Vainqueur {match}',
    loserOf: 'Perdant {match}',
  },
  regulations: {
    eyebrow: 'Document officiel',
    title: 'Déroulement et règlement du tournoi',
    sectionOverview: '1. Aperçu des tournois',
    sectionEventRules: '2. Directives générales',
    sectionCategoryRules: '3. Règles de jeu par catégorie',
    overviewHeaders: {
      tournament: 'Tournoi / Catégorie',
      dateStart: 'Date & Début',
      format: 'Format & Effectif',
      playTime: 'Durée',
      entryFee: 'Finance',
    },
    eventRuleLabels: {
      shinGuards: 'Protège-tibias obligatoires',
      oneTeamPerPlayer: 'Un seul club/équipe par catégorie',
      maxCoaches: 'Coachs max. sur le banc',
      noSmoking: 'Interdiction de fumer',
      noFood: 'Pas de nourriture/boissons sur le terrain',
      cancellation: 'Désistement / Absence',
      liability: 'Responsabilité & Assurance',
      awards: 'Récompenses',
    },
    ruleLabels: {
      preset: 'Modèle de règles',
      offside: 'Hors-jeu',
      backPass: 'Passe en retrait',
      sidelines: 'Lignes de touche',
      substitutions: 'Remplacements',
      gkDistribution: 'Relance du gardien',
      goalZone: 'Zone de tir',
      slidingTackles: 'Tacles glissés',
      freeKicks: 'Coups francs',
      restarts: 'Coup d’envoi & corners',
      ceilingHit: 'Ballon au plafond (salle)',
      ballType: 'Type de ballon',
      penalties: 'Tirs au but (tireurs)',
      forfeit: 'Score de forfait',
      yellowCard: 'Carton jaune / Expulsion temp.',
      redCard: 'Carton rouge',
      sfvFormatLinkLabel: 'Directives ASF 2026/27 (PDF)',
    },
    ruleValues: {
      SFV_INDOOR_FUTSAL: 'Futsal (Salle)',
      SFV_INDOOR_HALL: 'Football en salle (Indoor)',
      SFV_OUTDOOR: 'ASF Football extérieur',
      KINDERFUSSBALL: 'Football des enfants (G/F)',
      KICK_IN: 'Rentrée au pied (à ras terre)',
      THROW_IN: 'Rentrée à la main',
      DRIBBLE_IN: 'Conduite / Rentrée au pied',
      BOARDS_NO_OUT: 'Bandes (pas de touche)',
      FLYING: 'Volants',
      STOPPAGES: 'Lors des arrêts de jeu',
      OWN_HALF_FIRST: 'Doit toucher sa propre moitié',
      ANYWHERE: 'Au-delà de la ligne médiane autorisé',
      OPPONENT_HALF_ONLY: 'Uniquement depuis le camp adverse',
      FORBIDDEN: 'Interdit (faute)',
      ALLOWED: 'Autorisé',
      DIRECT_EXCEPT_BACKPASS: 'Direct (sauf passe en retrait)',
      ALL_INDIRECT: 'Indirect',
      ALL_INDIRECT_5M: 'Tous indirects (distance 5 m)',
      STANDARD: 'Standard ASF (direct/indirect)',
      INDIRECT_FREE_KICK_HALFWAY: 'Coup franc indirect sur la ligne médiane',
      INDIRECT_FREE_KICK: 'Coup franc indirect (point d’impact)',
      NOT_APPLICABLE: 'Non applicable (Extérieur)',
      FUTSAL: 'Ballon Futsal',
      SIZE_3: 'Taille 3',
      SIZE_4: 'Taille 4',
      SIZE_5: 'Taille 5',
      WHOLE_TOURNAMENT: 'Exclusion pour tout le tournoi',
      REST_OF_MATCH: 'Exclusion pour le match en cours',
      SFV_FORMAT_DESC: 'ASF (Tournoi extérieur selon directives 2026/27)',
      SFV_OUTDOOR_GENERAL_NOTICE: 'Ce tournoi en extérieur est régi de manière générale par les directives officielles ASF football des enfants et des juniors 2026/27.',
    },
  },
  tv: {
    liveNow: 'En cours',
    upNext: 'À suivre',
    standingsTitle: 'Classement en direct',
    qrCaption: 'Horaire live sur mobile',
    slideMatches: 'Matchs',
    slideStandings: 'Classement',
    autoRotating: 'Rotation auto',
    paused: 'En pause',
    exitTv: 'Quitter TV',
    noLiveMatches: 'Aucun match en cours — prochains matchs ci-dessous.',
  },
  desk: {
    loginTitle: 'Table de tournoi — Accès partagé',
    loginSubtitle: "Connexion partagée de l'événement pour l'ordinateur du club (Scores & Speaker).",
    eventCodeLabel: "Code de l'événement",
    passwordLabel: 'Mot de passe table',
    modeLabel: 'Ouvrir la vue',
    modeScorekeeper: 'Saisie des scores (Écriture)',
    modeSpeaker: 'Speaker / Annonceur (Lecture seule)',
    signIn: 'Se connecter',
    invalidCredentials: 'Code ou mot de passe invalide.',
    scorekeeperBadge: 'SAISIE DES SCORES',
    speakerBadge: 'LECTURE SEULE · SPEAKER',
    activeTournament: 'Tournoi actif',
    viewStandings: 'Voir le classement',
    standingsDrawerTitle: 'Classement en direct',
    filterActiveNext: 'Actifs & Suivants',
    filterAll: 'Tous les matchs',
    filterFinished: 'Terminés',
    pinnedSection: 'En cours & À suivre',
    otherMatchesSection: 'Autres matchs',
    startMatch: 'Démarrer',
    finishMatch: 'Terminer',
    reopenEdit: 'Modifier',
    roundLabel: 'Tour {current} / {total}',
    startAllMatches: 'Démarrer tous les matchs',
    endRoundNext: 'Terminer le tour → Tour suivant',
    allMatchesDoneHint: 'Tous les matchs de ce tour sont terminés. Prêt pour le tour suivant.',
    finishAllBeforeAdvance: 'Terminez d’abord tous les matchs de ce tour',
    tournamentCompleteTitle: 'Tournoi terminé',
    tournamentCompleteSubtitle: 'Tous les tours et matchs sont terminés.',
    noMatchOnField: 'Aucun match sur ce tour',
    noNextMatchOnField: 'Aucun autre match sur ce terrain',
    speakerNowPlaying: 'Match en cours',
    speakerNextOnField: 'Prochain match sur ce terrain',
    speakerTabMatches: 'Tous les matchs (Passés & À venir)',
    speakerTabStandings: 'Classement',
    speakerFilterAll: 'Tous',
    speakerFilterPast: 'Résultats passés',
    speakerFilterUpcoming: 'Matchs à venir',
    penaltyRowLabel: 'Tirs au but (décisif)',
    penaltyValidationError: 'Égalité en phase finale : veuillez saisir un score de tirs au but décisif.',
    tieWarningBanner: "Égalité parfaite dans un groupe terminé : l'organisateur doit fixer l'ordre manuellement.",
    speakerLiveZone: 'Matchs en cours',
    speakerUpNextZone: 'Prochains matchs — Appeler les équipes',
    speakerFinishedZone: 'Derniers résultats',
    speakerScoresHiddenNote: 'Info : les résultats sont masqués au public — ne pas annoncer.',
    speakerRosterHintOn: 'Cliquez sur une équipe pour consulter la liste des joueurs pour l’annonce (sans dates de naissance).',
    speakerRosterHintOff: 'Aucune liste des joueurs n’est demandée pour ce tournoi.',
    speakerRosterDrawerTitle: 'Effectif pour annonce',
    speakerRosterPrivacyNote: "Confidentialité : seuls les numéros et noms sont visibles — les dates de naissance restent strictement privées à l'organisateur.",
    speakerNoPlayers: 'Aucun joueur enregistré.',
    jerseyHeader: 'N°',
    playerNameHeader: 'Joueur / Joueuse',
  },
  auth: {
    eyebrow: 'Compte Pitcheetah',
    loginTitle: 'Connexion',
    loginSubtitle:
      'Un seul compte pour entraîneurs et organisateurs — gérer des tournois, inscrire des équipes et tenir vos effectifs.',
    registerTitle: 'Créer un compte',
    registerSubtitle:
      'Inscription gratuite — un seul compte Pitcheetah pour les rôles d’entraîneur et d’organisateur.',
    forgotPasswordTitle: 'Réinitialiser le mot de passe',
    forgotPasswordSubtitle:
      'Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.',
    forgotPasswordBtn: 'Mot de passe oublié ?',
    backToLoginBtn: 'Retour à la connexion',
    sendResetBtn: 'Envoyer le lien',
    resetSentInfo:
      'Si un compte existe pour cet e-mail, un lien de réinitialisation a été envoyé.',
    resetError: 'Impossible de traiter la demande.',
    pendingBtn: 'Veuillez patienter…',
    defaultClubLabel: 'Club par défaut (optionnel)',
    phoneOptionalLabel: 'Téléphone (optionnel)',
    firstNameLabel: 'Prénom',
    lastNameLabel: 'Nom',
    firstNamePlaceholder: 'Sandra',
    lastNamePlaceholder: 'Moser',
    personalNameHint:
      'Veuillez indiquer votre prénom et nom personnel (pas le nom du club — utilisez le champ « Club par défaut »).',
    confirmPasswordLabel: 'Confirmer le mot de passe',
    passwordsMismatch: 'Les deux mots de passe ne correspondent pas.',
    passwordMinHint: 'min. 15 caractères',
    passwordPolicyError:
      'Le mot de passe ne remplit pas encore les critères (min. 15 caractères, pas de motifs simples, pas de nom/e-mail).',
    passwordStrengthLabel: 'Robustesse du mot de passe',
    passwordStrength: {
      weak: 'Faible',
      fair: 'Correct',
      good: 'Bon',
      strong: 'Fort',
      very_strong: 'Très fort',
    },
    passwordTip:
      'Astuce : une phrase de passe de 3–4 mots (ex. « gazon vert dimanche matin ») est sûre et facile à retenir. Espaces et tous caractères autorisés.',
    passwordHelp: 'Au moins 15 caractères — majuscules, chiffres ou symboles non requis.',
    passwordRemaining: 'Encore {count} caractères jusqu’au minimum',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    passwordIssues: {
      too_short: 'Le mot de passe doit contenir au moins 15 caractères.',
      too_long: 'Le mot de passe ne doit pas dépasser 128 caractères.',
      low_variety: 'Trop peu de caractères différents ou trop répétés.',
      sequential_pattern:
        'Pas de suites simples de chiffres, lettres ou touches du clavier.',
      common_password: 'Ce mot de passe est trop courant et facile à deviner.',
      contains_personal_info:
        'Le mot de passe ne doit contenir ni votre nom, ni votre e-mail, ni « Pitcheetah ».',
    },
    verificationEmailNote:
      'Après inscription, nous vous envoyons un lien de confirmation par e-mail.',
    noAccountPrompt: 'Pas encore de compte Pitcheetah ?',
    goToRegisterLink: 'Créer un compte & voir les avantages',
    hasAccountPrompt: 'Déjà un compte Pitcheetah ?',
    goToLoginLink: 'Se connecter',
    benefitsSectionTitle: 'Un compte — des avantages pour chaque rôle',
    trainerBenefitsTitle: 'Avantages pour les entraîneurs',
    trainerBenefitsBadge: 'Entraîneur',
    organizerBenefitsTitle: 'Avantages pour les organisateurs',
    organizerBenefitsBadge: 'Organisateur',
    organizerBenefit1Title: 'Assistant guidé & règlement ASF',
    organizerBenefit1Desc:
      'Configurez catégories, groupes, terrains et modes de jeu en quelques minutes — règlement PDF généré automatiquement.',
    organizerBenefit2Title: 'Planificateur journalier & génération d’horaire',
    organizerBenefit2Desc:
      'Placez vos tournois par glisser-déposer avec contrôle en direct des durées, pauses et temps de jeu.',
    organizerBenefit3Title: 'Inscriptions, effectifs & table de tournoi réunis',
    organizerBenefit3Desc:
      'Gérez listes d’attente, paiements, listes de joueurs privées, affichage TV et saisie des scores au même endroit.',
  },
};

export const en: Dictionary = {
  appName: 'Pitcheetah',
  nav: {
    directory: 'Tournaments',
    desk: 'Tournament Desk',
    privacyPolicy: 'Privacy Notice',
    terms: 'Terms of Service',
    tvDemo: 'TV View',
    demoMenu: 'Prototype Roles',
    openPublicLive: 'Public Live (Mobile)',
    openTvDisplay: 'Venue TV Display',
    openScorekeeper: 'Scorekeeper (Write)',
    openSpeaker: 'Speaker (Read-Only)',
    resetDemo: 'Reset Demo Data',
    signOutDesk: 'Sign Out',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  common: {
    backToDirectory: 'All Tournaments',
    backToEvent: 'Back to Event',
    readFailed: 'Could not load the data.',
    loadingData: 'Loading data…',
    retry: 'Try again',
    actionFailed: 'The action failed.',
    backToTournament: 'Back to Tournament',
    close: 'Close',
    field: 'Field',
    allFields: 'All Fields',
    allTeams: 'All Teams',
    allCategories: 'All Categories',
    category: 'Category',
    allAssociations: 'All Regional Associations',
    regionalAssociation: 'Regional Association',
    allStatuses: 'All Statuses',
    searchPlaceholder: 'Search event, club, or venue…',
    live: 'Live',
    finished: 'Finished',
    scheduled: 'Scheduled',
    forfeit: 'Forfeit',
    openSpots: 'Open Spots',
    waitlist: 'Waitlist',
    closed: 'Closed',
    saved: 'Saved',
    printPdf: 'Print / PDF',
    viewRegulations: 'Tournament Regulations / PDF',
    viewLive: 'Live Schedule',
    openTvView: 'TV View',
    withReferee: 'With referee',
    withoutReferee: 'Without referee',
    playersCount: 'Format',
    maxSquad: 'Max squad',
    minPlay: 'min play',
    minPause: 'min pause',
    pensShort: 'pens',
    group: 'Group',
    yes: 'Yes',
    no: 'No',
  },
  categories: {
    JUNIOREN_G: 'Juniors G',
    JUNIOREN_F: 'Juniors F',
    JUNIOREN_E: 'Juniors E',
    JUNIOREN_D7: 'Juniors D7',
    JUNIOREN_D9: 'Juniors D9',
    JUNIOREN_C: 'Juniors C',
    JUNIOREN_B: 'Juniors B',
    JUNIOREN_A: 'Juniors A',
    JUNIORINNEN_FF7: 'Girls FF-7',
    JUNIORINNEN_FF9: 'Girls FF-9',
    JUNIORINNEN_FF11: 'Girls FF-11',
    JUNIORINNEN_FF14: 'Girls FF-14',
    JUNIORINNEN_FF17: 'Girls FF-17',
    JUNIORINNEN_FF21: 'Girls FF-21',
  },
  regionalAssociations: {
    ACGF: 'ACGF — Geneva (ACGF)',
    ACVF: 'ACVF — Vaud (ACVF)',
    AFF: 'AFF-FFV — Fribourg (AFF-FFV)',
    AFV: 'AFV — Aargau (AFV)',
    ANF: 'ANF — Neuchâtel (ANF)',
    AVF: 'AVF-WFV — Valais (AVF-WFV)',
    FTC: 'FTC — Ticino (FTC)',
    FVBJ: 'FVBJ — Bern / Jura (FVBJ)',
    FVNWS: 'FVNWS — Northwestern Switzerland (FVNWS)',
    FVRZ: 'FVRZ — Zurich Region (FVRZ)',
    IFV: 'IFV — Central Switzerland (IFV)',
    OFV: 'OFV — Eastern Switzerland (OFV)',
    SOFV: 'SOFV — Solothurn (SOFV)',
  },
  strengthLevels: {
    PROMOTION: 'Promotion',
    LEVEL_1: '1st Division',
    LEVEL_2: '2nd Division',
    LEVEL_3: '3rd Division',
    OPEN: 'Open',
  },
  stages: {
    GROUP: 'Group Stage',
    QUARTERFINAL: 'Quarterfinal',
    CONSOLATION_SEMI: 'Consolation Semifinal',
    SEMIFINAL: 'Semifinal',
    PLACEMENT: 'Placement Match',
    THIRD_PLACE: '3rd Place Match',
    FINAL: 'Final',
  },
  directory: {
    eyebrow: 'Public Tournament Directory',
    title: 'Football Tournaments',
    subtitle: 'Live match schedules, numbered fields, standings, and regulations.',
    filters: 'Filter',
    emptyTitle: 'No matching tournaments',
    emptyDescription: 'Adjust your search term or filters to discover more events.',
    clearFilters: 'Clear filters',
    spotsLeft: 'spots left',
    viewEvent: 'View Event',
    liveNowHeading: 'Live Now',
    allTournamentsHeading: 'Upcoming Tournaments',
    pastTournamentsHeading: 'Past Tournaments',
    viewStandings: 'Standings',
    viewSchedule: 'Schedule',
    categoriesSelectedCount: '{count} categories',
    allStrengthLevels: 'All strength levels',
    strengthLevelsSelectedCount: '{count} strength levels',
    associationsSelectedCount: '{count} associations',
    mapFilterHint: 'Click any regional association on the map to toggle',
    showAllAssociations: 'Show all associations',
    tournamentsShort: 'tournaments',
    trainerAutoFilterNotice: 'Filtered to your trainer team categories ({categories})',
    showAllCategories: 'Show all categories',
    clearCategorySelection: 'Clear selection',
    onlyOpenRegistration: 'Registration open only',
    includeWaitlist: 'Include waitlist',
    includeCancelled: 'Show cancelled',
    noUpcomingMatchingFilters: 'No upcoming tournaments match these registration filters.',
  },
  event: {
    descriptionHeading: 'About this Event',
    tournamentsHeading: 'Tournaments at this Event',
    regulationsCta: 'View Regulations & PDF',
    registrationNote: 'Team self-registration & volunteer shifts arrive in Prototype Slice 2.',
    contactLabel: 'Organizer contact',
  },
  publicTournament: {
    filterByTeam: 'Filter by team',
    registrationButton: 'Register a team',
    registrationWaitlist: 'Join the waitlist',
    notFound: 'Tournament not found',
    nextMatchEyebrow: 'Next Match',
    nextMatchVs: 'vs.',
    tabMatches: 'Matches / Schedule',
    tabStandings: 'Standings',
    tabRules: 'Tournament Rules',
    groupsHeading: 'Groups',
    standingsHiddenNotice: 'Live scores and standings are hidden by the organizer for this category.',
    unresolvedTieNotice: 'Completely tied after all tiebreakers — final order awaits organizer confirmation.',
    regulationsFooterLink: 'View Tournament Regulations / Print PDF',
    scheduleNotPublished: 'Schedule has not been published yet.',
    noMatchesForTeam: 'No matches found for the selected team.',
    tableHeaders: {
      pos: '#',
      team: 'Team',
      played: 'P',
      won: 'W',
      drawn: 'D',
      lost: 'L',
      goals: 'Goals',
      gd: 'GD',
      pts: 'Pts',
    },
    bracketHeading: 'Knockout & Placement Matches',
    finalStandingsTitle: 'Final Standings',
    groupStandingsTitle: 'Group Stage Standings',
    rankPlaceholder: '{rank}. Group {group}',
    winnerOf: 'Winner {match}',
    loserOf: 'Loser {match}',
  },
  regulations: {
    eyebrow: 'Official Document',
    title: 'Schedule & Tournament Regulations',
    sectionOverview: '1. Tournament Overview',
    sectionEventRules: '2. Event Policies & House Rules',
    sectionCategoryRules: '3. Category Football Rules',
    overviewHeaders: {
      tournament: 'Tournament / Category',
      dateStart: 'Date & Start',
      format: 'Format & Squad',
      playTime: 'Play Time',
      entryFee: 'Entry Fee',
    },
    eventRuleLabels: {
      shinGuards: 'Shin guards mandatory',
      oneTeamPerPlayer: 'One team per player in same category',
      maxCoaches: 'Max coaches on bench',
      noSmoking: 'No smoking in venue',
      noFood: 'No food/drinks in playing area',
      cancellation: 'Cancellation / No-show policy',
      liability: 'Liability & Insurance',
      awards: 'Awards & Prizes',
    },
    ruleLabels: {
      preset: 'Rule preset',
      offside: 'Offside rule',
      backPass: 'Back-pass rule',
      sidelines: 'Sidelines / Out of bounds',
      substitutions: 'Substitutions',
      gkDistribution: 'Goalkeeper distribution',
      goalZone: 'Goal scoring zone',
      slidingTackles: 'Sliding tackles',
      freeKicks: 'Free kicks',
      restarts: 'Kick-offs & corners',
      ceilingHit: 'Ball hits ceiling (indoor)',
      ballType: 'Ball type',
      penalties: 'Penalty shootout (kickers)',
      forfeit: 'Default forfeit score',
      yellowCard: 'Yellow card / Time penalty',
      redCard: 'Red card sanction',
      sfvFormatLinkLabel: 'SFV Regulations 2026/27 (PDF)',
    },
    ruleValues: {
      SFV_INDOOR_FUTSAL: 'Futsal (Indoor)',
      SFV_INDOOR_HALL: 'Indoor Hall Football',
      SFV_OUTDOOR: 'SFV Outdoor Football',
      KINDERFUSSBALL: 'Kids Football (G/F)',
      KICK_IN: 'Kick-in (flat on ground)',
      THROW_IN: 'Throw-in',
      DRIBBLE_IN: 'Dribble-in / Kick-in',
      BOARDS_NO_OUT: 'Boards (no sidelines)',
      FLYING: 'Rolling / Flying',
      STOPPAGES: 'During stoppages only',
      OWN_HALF_FIRST: 'Must touch own half first',
      ANYWHERE: 'Allowed past halfway line',
      OPPONENT_HALF_ONLY: 'Opponent half only',
      FORBIDDEN: 'Forbidden (foul)',
      ALLOWED: 'Allowed',
      DIRECT_EXCEPT_BACKPASS: 'Direct (except back-pass)',
      ALL_INDIRECT: 'Indirect',
      ALL_INDIRECT_5M: 'All indirect (5 m distance)',
      STANDARD: 'Standard SFV (direct & indirect)',
      INDIRECT_FREE_KICK_HALFWAY: 'Indirect free kick at halfway line',
      INDIRECT_FREE_KICK: 'Indirect free kick (under contact)',
      NOT_APPLICABLE: 'Not applicable (Outdoor)',
      FUTSAL: 'Futsal ball',
      SIZE_3: 'Size 3',
      SIZE_4: 'Size 4',
      SIZE_5: 'Size 5',
      WHOLE_TOURNAMENT: 'Excluded for entire tournament',
      REST_OF_MATCH: 'Excluded for rest of match',
      SFV_FORMAT_DESC: 'SFV (Outdoor per official 2026/27 regulations)',
      SFV_OUTDOOR_GENERAL_NOTICE: 'This outdoor tournament is generally governed by the official SFV Youth Football Regulations 2026/27 (with tournament-specific settings below).',
    },
  },
  tv: {
    liveNow: 'Live Now',
    upNext: 'Up Next',
    standingsTitle: 'Live Standings',
    qrCaption: 'Live schedule on your phone',
    slideMatches: 'Matches',
    slideStandings: 'Standings',
    autoRotating: 'Auto-rotate',
    paused: 'Paused',
    exitTv: 'Exit TV',
    noLiveMatches: 'No match currently live — upcoming fixtures below.',
  },
  desk: {
    loginTitle: 'Tournament Desk — Shared Login',
    loginSubtitle: 'Event-scoped shared credentials for the club laptop (Scorekeeper & Speaker).',
    eventCodeLabel: 'Event Code',
    passwordLabel: 'Desk Password',
    modeLabel: 'Start in view',
    modeScorekeeper: 'Scorekeeper (Write)',
    modeSpeaker: 'Speaker / Announcer (Read-Only)',
    signIn: 'Sign In',
    invalidCredentials: 'Invalid event code or desk password.',
    scorekeeperBadge: 'SCOREKEEPER',
    speakerBadge: 'READ-ONLY · SPEAKER',
    activeTournament: 'Active Tournament',
    viewStandings: 'View Standings',
    standingsDrawerTitle: 'Live Standings',
    filterActiveNext: 'Active & Next Up',
    filterAll: 'All Matches',
    filterFinished: 'Finished',
    pinnedSection: 'Live & Next Up',
    otherMatchesSection: 'Other Matches',
    startMatch: 'Start',
    finishMatch: 'Finish',
    reopenEdit: 'Edit',
    roundLabel: 'Round {current} / {total}',
    startAllMatches: 'Start All Matches',
    endRoundNext: 'End Round → Next Round',
    allMatchesDoneHint: 'All matches in this round are finished. Ready to move to the next round.',
    finishAllBeforeAdvance: 'Finish all matches in this round first',
    tournamentCompleteTitle: 'Tournament Complete',
    tournamentCompleteSubtitle: 'All rounds and matches have finished.',
    noMatchOnField: 'No match in this round',
    noNextMatchOnField: 'No further match on this field',
    speakerNowPlaying: 'Current Match',
    speakerNextOnField: 'Next on this Field',
    speakerTabMatches: 'All Matches (Past & Upcoming)',
    speakerTabStandings: 'Standings',
    speakerFilterAll: 'All',
    speakerFilterPast: 'Past Results',
    speakerFilterUpcoming: 'Upcoming',
    penaltyRowLabel: 'Penalty Shootout (Decisive)',
    penaltyValidationError: 'Knockout/placement draw: please enter a decisive penalty shootout score.',
    tieWarningBanner: 'Unbreakable tie in a finished group: Organizer must set final rank order manually.',
    speakerLiveZone: 'Currently Live',
    speakerUpNextZone: 'Up Next — Call to Fields',
    speakerFinishedZone: 'Recently Finished',
    speakerScoresHiddenNote: 'Note: Scores are hidden publicly for this category — do not announce scores.',
    speakerRosterHintOn: 'Click any team to view the player list for announcements (no birthdates).',
    speakerRosterHintOff: 'No player list is collected for this tournament.',
    speakerRosterDrawerTitle: 'Announcement Roster',
    speakerRosterPrivacyNote: 'Privacy: Only jersey numbers and names are shown — dates of birth remain strictly private to the organizer.',
    speakerNoPlayers: 'No players submitted.',
    jerseyHeader: '#',
    playerNameHeader: 'Player',
  },
  auth: {
    eyebrow: 'Pitcheetah Account',
    loginTitle: 'Sign In',
    loginSubtitle:
      'One account for coaches and organizers — run tournaments, register teams, and manage squads.',
    registerTitle: 'Create Account',
    registerSubtitle:
      'Sign up free — one unified Pitcheetah account for both coaching and organizing tournaments.',
    forgotPasswordTitle: 'Reset Password',
    forgotPasswordSubtitle:
      'Enter your email address and we will send you a password reset link.',
    forgotPasswordBtn: 'Forgot password?',
    backToLoginBtn: 'Back to Sign In',
    sendResetBtn: 'Send reset link',
    resetSentInfo:
      'If an account exists for that email address, a password reset link has been sent.',
    resetError: 'Could not process the request.',
    pendingBtn: 'Please wait…',
    defaultClubLabel: 'Default club (optional)',
    phoneOptionalLabel: 'Phone number (optional)',
    firstNameLabel: 'First name',
    lastNameLabel: 'Last name',
    firstNamePlaceholder: 'Sandra',
    lastNamePlaceholder: 'Moser',
    personalNameHint:
      'Please enter your personal first and last name (not a club name — use the "Default club" field instead).',
    confirmPasswordLabel: 'Confirm password',
    passwordsMismatch: 'The two passwords do not match.',
    passwordMinHint: 'min. 15 characters',
    passwordPolicyError:
      'Password does not yet meet the requirements (min. 15 characters, no simple patterns, no name/email).',
    passwordStrengthLabel: 'Password strength',
    passwordStrength: {
      weak: 'Weak',
      fair: 'Fair',
      good: 'Good',
      strong: 'Strong',
      very_strong: 'Very strong',
    },
    passwordTip:
      'Tip: a passphrase of 3–4 words (e.g. "green grass on sunday") is secure and easy to remember. Spaces and all characters are allowed.',
    passwordHelp: 'At least 15 characters — uppercase, digits or symbols are not required.',
    passwordRemaining: '{count} more characters to reach the minimum',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    passwordIssues: {
      too_short: 'Password must be at least 15 characters long.',
      too_long: 'Password must not exceed 128 characters.',
      low_variety: 'Too few different or too many repeated characters.',
      sequential_pattern:
        'Please avoid simple number, alphabet or keyboard sequences.',
      common_password: 'This password is too common and easy to guess.',
      contains_personal_info:
        'Password must not contain your name, email or "Pitcheetah".',
    },
    verificationEmailNote:
      'After signing up, we will send a confirmation link to your email address.',
    noAccountPrompt: 'New to Pitcheetah?',
    goToRegisterLink: 'Create account & see benefits',
    hasAccountPrompt: 'Already have a Pitcheetah account?',
    goToLoginLink: 'Sign in',
    benefitsSectionTitle: 'One account — built for both roles',
    trainerBenefitsTitle: 'Benefits for Trainers',
    trainerBenefitsBadge: 'Trainer',
    organizerBenefitsTitle: 'Benefits for Organizers',
    organizerBenefitsBadge: 'Organizer',
    organizerBenefit1Title: 'Guided tournament wizard & SFV regulations',
    organizerBenefit1Desc:
      'Configure categories, groups, fields, and playing modes in minutes — with a ready-to-print PDF Turnierreglement.',
    organizerBenefit2Title: 'Drag-and-drop day planner & schedule builder',
    organizerBenefit2Desc:
      'Arrange all tournaments proportionally across venue days with live duration and playing-time feedback.',
    organizerBenefit3Title: 'Registrations, rosters & matchday desk in one hub',
    organizerBenefit3Desc:
      'Manage waitlists, payments, private age-checked player lists, venue TV displays, and live scorekeeping centrally.',
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { de, fr, en };

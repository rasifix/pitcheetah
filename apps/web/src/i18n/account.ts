export const accountDe = {
  auth: {
    eyebrow: 'Pitcheetah-Konto',
    loginBreadcrumb: 'Anmeldung',
    registerBreadcrumb: 'Registrierung',
    resetPasswordBreadcrumb: 'Passwort zurücksetzen',
    invitationBreadcrumb: 'Einladung',
    loginSubtitle:
      'Ein Konto für Trainer und Organisatoren — Turniere verwalten, Teams anmelden und Kader pflegen.',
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
    invalidLogin: 'E-Mail oder Passwort ungültig.',
    emailExists: 'Für diese E-Mail existiert bereits ein Konto.',
    defaultClubLabel: 'Standard-Verein (optional)',
    phoneOptionalLabel: 'Telefonnummer (optional)',
    firstNamePlaceholder: 'Sandra',
    lastNamePlaceholder: 'Moser',
    personalNameHint:
      'Bitte gib deinen persönlichen Vor- und Nachnamen an (nicht den Vereinsnamen — dieser gehört ins Feld «Standard-Verein»).',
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
    passwordHelp:
      'Mindestens 15 Zeichen — Gross-/Kleinschreibung, Zahlen oder Sonderzeichen sind nicht nötig.',
    passwordRemaining: 'Noch {count} Zeichen bis zum Minimum',
    showPassword: 'Passwort anzeigen',
    hidePassword: 'Passwort verbergen',
    passwordIssues: {
      too_short: 'Das Passwort muss mindestens 15 Zeichen lang sein.',
      too_long: 'Das Passwort darf höchstens 128 Zeichen lang sein.',
      low_variety: 'Zu wenige verschiedene oder zu oft wiederholte Zeichen.',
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
    trainerBenefit1Title: 'Stammkader vorbereiten (z. B. 20 Spieler)',
    trainerBenefit1Desc:
      'Erfasse alle Spieler:innen eines Teams einmalig mit Jahrgang & Rückennummer und wähle pro Turnier per Klick aus.',
    trainerBenefit2Title: 'Teams & SFV-Kategorien verwalten',
    trainerBenefit2Desc:
      'Lege deine Club-Teams inkl. SFV-Kategorie an und nutze sie direkt bei Anmeldungen und Spielerlisten.',
    trainerBenefit3Title: 'Automatischer Kategorie-Filter',
    trainerBenefit3Desc:
      'Auf der Startseite werden eingeloggt standardmässig genau die Turniere deiner Team-Kategorien angezeigt.',
    organizerBenefitsTitle: 'Vorteile für Organisatoren',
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
  emailVerification: {
    modalTitle: 'E-Mail-Adresse bestätigen',
    modalIntroBefore: 'Wir haben eine Bestätigungs-E-Mail an ',
    modalIntroAfter:
      ' gesendet. Klicke auf den Link in der E-Mail oder füge den Bestätigungscode (oder Link) hier direkt ein:',
    codeInputLabel: 'Bestätigungscode oder -link',
    codeInputPlaceholder: 'Code oder Link aus der E-Mail einfügen…',
    codeRequiredError: 'Bitte gib den Bestätigungscode oder -link ein.',
    codeInvalidError: 'Der Bestätigungscode ist ungültig oder abgelaufen.',
    linkInvalidError: 'Der Bestätigungslink ist ungültig oder abgelaufen.',
    resentToEmail: 'Bestätigungs-E-Mail wurde erneut an {email} gesendet.',
    resendBtn: 'Bestätigungs-E-Mail erneut senden',
    enterCodeBtn: 'Code eingeben',
    enterVerificationCodeBtn: 'Bestätigungscode eingeben',
    bannerTitle: 'E-Mail-Adresse noch nicht bestätigt',
    bannerBody:
      'Bitte bestätige deine E-Mail-Adresse ({email}) über den Link oder Code in deinem Postfach, bevor du Anlässe erstellst oder Teams anmeldest.',
    bannerResentSuffix: ' Bestätigungs-E-Mail wurde erneut versendet.',
    eventWizardVerifyPrompt:
      'Bitte bestätige zuerst deine E-Mail-Adresse ({email}), bevor du einen neuen Anlass anlegst.',
    pageTitle: 'E-Mail-Bestätigung',
    pageSubtitle: 'Bestätigung deiner E-Mail-Adresse für Pitcheetah.',
    missingTokenTitle: 'Kein Bestätigungstoken gefunden',
    missingTokenBody:
      'Bitte öffne den vollständigen Link aus deiner Bestätigungs-E-Mail.',
    verifying: 'E-Mail-Adresse wird überprüft…',
    confirmedTitle: 'E-Mail-Adresse bestätigt',
    confirmedBefore: 'Die E-Mail-Adresse ',
    confirmedAfter: ' ({purpose}) wurde erfolgreich bestätigt.',
    failedTitle: 'Bestätigung fehlgeschlagen',
    goToOrganizer: 'Zum Organisatorbereich',
    goToTrainer: 'Zum Trainerbereich',
    signInNow: 'Jetzt anmelden',
    purposes: {
      EVENT_CONTACT: 'Kontakt-E-Mail des Anlasses',
      TEAM_COACH: 'Trainer-E-Mail der Team-Anmeldung',
      ACCOUNT: 'Pitcheetah-Konto',
    },
  },
  profile: {
    title: 'Profil',
    subtitle: 'Deine Kontaktdaten und Kontoeinstellungen.',
    signInRequired: 'Melde dich an, um dein Profil anzusehen.',
    editHeading: 'Persönliche Angaben bearbeiten',
    profileSaved: 'Profil gespeichert.',
    profileSaveFailed: 'Profil konnte nicht gespeichert werden.',
  },
  accountDeletion: {
    subtitle: 'Aktive Trainer- und Organisatorrollen zuerst übergeben.',
    requestButton: 'Löschung anfragen',
    cancelRequest: 'Löschanfrage abbrechen',
    impactHeading: 'Diese Rollen brauchen einen Nachfolger',
    noHandover:
      'Für aktive Turniere ist keine Rollenübergabe erforderlich. Nach Bestätigung kannst du dein Konto sofort löschen.',
    activeUntilAccepted:
      'Dein Konto bleibt aktiv und nutzbar, bis alle Nachfolger die Übernahme bestätigt haben. Vorher wird es weder deaktiviert noch gelöscht.',
    successorEmail: 'E-Mail des Nachfolgers',
    pending: 'Bestätigung ausstehend',
    accepted: 'Übernahme bestätigt',
    requestFailed: 'Die Löschanfrage konnte nicht erstellt werden.',
    requestCreated:
      'Nachfolger wurden benachrichtigt. Dein Konto bleibt aktiv, bis alle Übernahmen bestätigt sind.',
    acceptButton: 'Rolle übernehmen',
    acceptFailed: 'Die Rollenübernahme konnte nicht bestätigt werden.',
    acceptedFeedback: 'Rollenübernahme bestätigt.',
    deletionComplete: 'Das angefragte Konto wurde gelöscht. Du bleibst angemeldet.',
    selfDeletionComplete:
      'Dein Konto wurde endgültig gelöscht und du wurdest abgemeldet.',
    confirmTitle: 'Konto endgültig löschen?',
    confirmBody:
      'Das Konto und alle gespeicherten Trainer-Kader werden gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.',
    lastAdmin: 'Vor dem Löschen muss ein weiterer Platform Admin ernannt werden.',
    cancelledTournamentNote:
      'Annullierte Turniere brauchen keine Übergabe. Ihre Daten werden drei Monate nach der Annullierung gelöscht.',
    signInRequired: 'Melde dich an, um die Rollenübergabe anzunehmen.',
    acceptancePrompt:
      'Du wurdest gebeten, eine aktive Event-Rolle zu übernehmen. Prüfe, dass du mit der passenden E-Mail angemeldet bist, bevor du bestätigst.',
  },
  platformAdmin: {
    subtitle: 'Pilotzugang und Benutzerrollen verwalten.',
    invitations: 'Piloteinladungen',
    users: 'Benutzer',
    userAccount: 'Konto',
    filterClub: 'Verein filtern',
    activity: 'Aktivität',
    organizedTournaments: 'Turniere organisiert',
    registeredTeams: 'Teams angemeldet',
    defaultClub: 'Stammverein',
    pilot: 'Pilot',
    adminShort: 'Admin',
    verifiedShort: 'Bestätigt',
    userActions: 'Aktionen für {name}',
    expandUser: 'Details für {name} öffnen',
    collapseUser: 'Details für {name} schliessen',
    closeUserDetails: 'Detailbereich schliessen',
    inviteToPilot: 'Zum Pilot einladen',
    expiryDays: 'Gültig für (Tage)',
    sendInvitation: 'Einladung senden',
    acceptInvitation: 'Piloteinladung annehmen',
    invitationStatuses: {
      PENDING: 'Offen',
      ACCEPTED: 'Eingelöst',
      REVOKED: 'Widerrufen',
      EXPIRED: 'Abgelaufen',
    },
    searchUsers: 'Benutzer suchen',
    assignAdmin: 'Zum Platform Admin ernennen',
    eventRoles: 'Event-Rollen',
    trainerAsSubmitter: 'Anmeldende Person',
    trainerAsCoach: 'bestätigte Trainer-E-Mail',
    trainerAsBoth: 'Anmeldende Person und Trainer',
    pilotAccess: 'Darf Events erstellen',
    sent: 'Einladung wurde versendet.',
    emptyInvitations: 'Noch keine Piloteinladungen.',
    emptyUsers: 'Keine Benutzer gefunden.',
    expiresAt: 'Gültig bis',
    invitedBy: 'Eingeladen von',
    unverified: 'Nicht bestätigt',
    accessRequired: 'Platform-Admin-Zugriff erforderlich.',
    pilotAccessRequired:
      'Zum Erstellen eines Anlasses ist eine Piloteinladung erforderlich.',
    createEventAccess: 'Kann neue Turniere organisieren',
    createdAt: 'Erstellt am',
    prevPage: '← Zurück',
    nextPage: 'Weiter →',
    appointConfirmTitle: 'Platform Admin ernennen?',
    appointConfirmBody:
      'Möchtest du {name} ({email}) dauerhaft zum Platform Admin ernennen? Diese Rolle gewährt vollen Zugriff auf Pilotzugänge und Benutzerkonten.',
    revokeConfirmTitle: 'Piloteinladung widerrufen?',
    revokeConfirmBody:
      'Möchtest du die offene Piloteinladung für {email} widerrufen? Der Einladungslink wird sofort ungültig.',
    revokeConfirmBtn: 'Einladung widerrufen',
    pilotInvitationTitle: 'Piloteinladung',
    pilotInvitationLoadFailed:
      'Piloteinladung konnte nicht geladen werden oder ist abgelaufen.',
  },
  oauth: {
    title: 'Zugriff für KI-Client freigeben',
    subtitle: 'Prüfe die angeforderten Berechtigungen, bevor du dein Pitcheetah-Konto verbindest.',
    clientRequestHeading: '{clientName} möchte auf dein Pitcheetah-Konto zugreifen',
    signedInAs: 'Angemeldet als',
    privacyNotice:
      'Datenschutz-Garantie: Spielerlisten mit Namen und Geburtsdaten von Kindern werden niemals über KI-/MCP-Verbindungen geteilt. Veröffentlichen, Stornieren oder Löschen bleibt der Web-App vorbehalten.',
    selectScopesLabel: 'Berechtigungen auswählen',
    approveBtn: 'Zugriff erlauben',
    denyBtn: 'Ablehnen',
    redirecting: 'Weiterleitung läuft …',
    invalidRequest:
      'Ungültige oder unvollständige OAuth-Anfrage. Bitte starte die Verbindung erneut in deinem KI-Client.',
    verifyEmailRequired:
      'Bitte bestätige zuerst deine E-Mail-Adresse, bevor du einen KI-Client verbindest.',
    selectAtLeastOneScope: 'Bitte wähle mindestens eine Berechtigung aus.',
    scopes: {
      'trainer:read': {
        label: 'Gespeicherte Teams & Anmeldungen lesen',
        description:
          'Sieht deine gespeicherten Teams (nur Kadergrösse, keine Spielernamen/-geburtsdaten) und deine Turnieranmeldungen.',
      },
      'trainer:register': {
        label: 'Teams für offene Turniere anmelden',
        description:
          'Darf Teams für veröffentlichte Anlässe mit offenem Anmeldefenster anmelden (ohne Spielerlisten).',
      },
      'organizer:read': {
        label: 'Eigene Anlässe, Turniere & Regelvorlagen lesen',
        description:
          'Sieht deine mitverwalteten Anlässe, Turniere und Regelvorlagen (keine Spielerlisten).',
      },
      'organizer:draft': {
        label: 'Entwurfs-Anlässe & -Turniere erstellen und planen',
        description:
          'Darf neue private Entwurfs-Anlässe und -Turniere anlegen und Spielpläne entwerfen. Veröffentlichte Anlässe bleiben geschützt.',
      },
    },
    grantsTitle: 'Verbundene KI- & MCP-Clients',
    grantsSubtitle:
      'Externe KI-Assistenten, die aktuell über OAuth 2.1 mit deinem Konto verbunden sind.',
    grantsEmpty: 'Aktuell sind keine externen KI-Clients mit deinem Konto verbunden.',
    revokeBtn: 'Trennen',
    revokedToast: 'Verbindung wurde sofort widerrufen.',
    connectedSince: 'Verbunden am',
    lastUsed: 'Zuletzt aktiv',
  },
};

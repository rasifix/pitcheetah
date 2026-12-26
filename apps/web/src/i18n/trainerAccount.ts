import type { Locale } from '@pitcheetah/shared/domain/types';

export interface TrainerAccountStrings {
  navLabel: string;
  navLoggedInPrefix: string;
  eyebrow: string;
  authTitle: string;
  authSubtitle: string;
  signInTab: string;
  signUpTab: string;
  benefitsHeading: string;
  benefit1Title: string;
  benefit1Desc: string;
  benefit2Title: string;
  benefit2Desc: string;
  benefit3Title: string;
  benefit3Desc: string;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  clubNameLabel: string;
  passwordLabel: string;
  signInBtn: string;
  signUpBtn: string;
  fillDemoBtn: string;
  demoAccountsHeading: string;
  demoHint: string;
  invalidLogin: string;
  emailExists: string;
  signOutBtn: string;
  orMagicLinkNote: string;
  goToMagicLinkBtn: string;
  orAccountCardTitle: string;
  orAccountCardDesc: string;
  openTrainerAccountBtn: string;
  workspaceTitle: string;
  workspaceSubtitle: string;
  tabTeams: string;
  tabRegistrations: string;
  myTeamsHeading: string;
  addTeamBtn: string;
  createTeamTitle: string;
  clubLabel: string;
  teamSuffixLabel: string;
  teamSuffixPlaceholder: string;
  categoryLabel: string;
  categoryPlaceholder: string;
  saveTeamBtn: string;
  editTeamBtn: string;
  editTeamModalTitle: string;
  deleteTeamBtn: string;
  deleteTeamConfirmTitle: string;
  deleteTeamConfirmBody: string;
  tabActiveRegistrations: string;
  tabCancelledRegistrations: string;
  noCancelledRegistrations: string;
  noTeamsTitle: string;
  noTeamsDesc: string;
  squadHeading: string;
  squadCountBadge: string;
  addSquadPlayerBtn: string;
  savePlayerBtn: string;
  firstNameLabel: string;
  lastNameLabel: string;
  dobLabel: string;
  jerseyLabel: string;
  editPlayerBtn: string;
  editPlayerModalTitle: string;
  saveChangesBtn: string;
  cancelEditBtn: string;
  removePlayerBtn: string;
  noSquadPlayersYet: string;
  squadEmptyHint: string;
  autoFilterHint: string;
  browseMatchingBtn: string;
  noRegistrationsTitle: string;
  noRegistrationsDesc: string;
  // Squad picker in TrainerPortalPage (UI-07)
  pickerTitle: string;
  pickerDesc: string;
  pickerTeamSelectLabel: string;
  pickerSelectedCounter: string;
  pickerMaxReachedNote: string;
  pickerAddNewToggle: string;
  pickerSaveToSquadCheckbox: string;
  pickerCreateNewPlayerHeading: string;
  pickerAddNewPlayerBtn: string;
  pickerSignInHint: string;
  pickerNoTeamsHint: string;
  pickerManageTeamsLink: string;
  // Registration prefill in TeamRegistrationPage (UI-06)
  regSavedTeamPickerLabel: string;
  regSavedTeamManualOption: string;
  // Already-registered indicator badges for signed-in Trainers
  registeredOneTeamBadge: string;
  registeredMultiTeamsBadge: string;
  alreadyRegisteredEventNoticeSingle: string;
  alreadyRegisteredEventNoticeMulti: string;
  manageExistingBtn: string;
  // Post-tournament Receipt / Quittung (UC-12b)
  receipt: {
    downloadPdfBtn: string;
    openReceiptBtn: string;
    viewPrintBtn: string;
    printBtn: string;
    backToPortal: string;
    availableAfterTournamentNote: string;
    notAvailableTitle: string;
    notAvailableDesc: string;
    documentTitle: string;
    documentSubtitle: string;
    receiptNumber: string;
    issuedDate: string;
    organizerLabel: string;
    eventLabel: string;
    venueLabel: string;
    tournamentLabel: string;
    categoryLabel: string;
    dateLabel: string;
    teamLabel: string;
    clubLabel: string;
    coachLabel: string;
    paymentStatusLabel: string;
    paymentStatusValue: string;
    amountPaidLabel: string;
    confirmationText: string;
    footerNote: string;
  };
}

const de: TrainerAccountStrings = {
  navLabel: 'Trainer',
  navLoggedInPrefix: 'Trainer',
  eyebrow: 'Mein Trainer-Bereich',
  authTitle: 'Teams & Stammkader',
  authSubtitle:
    'Melde dich mit deinem Pitcheetah-Konto an oder erstelle ein kostenloses Konto, um Teams anzumelden, Stammkader einmalig zu pflegen und Quittungen abzurufen.',
  signInTab: 'Anmelden',
  signUpTab: 'Konto erstellen',
  benefitsHeading: 'Deine Möglichkeiten im Trainer-Bereich',
  benefit1Title: 'Stammkader vorbereiten (z. B. 20 Spieler)',
  benefit1Desc:
    'Erfasse alle Spieler:innen eines Teams einmalig mit Jahrgang & Rückennummer und wähle pro Turnier per Klick aus.',
  benefit2Title: 'Teams & SFV-Kategorien verwalten',
  benefit2Desc:
    'Lege deine Club-Teams inkl. SFV-Kategorie an und nutze sie direkt bei Anmeldungen und Spielerlisten.',
  benefit3Title: 'Automatischer Kategorie-Filter',
  benefit3Desc:
    'Auf der Startseite werden eingeloggt standardmässig genau die Turniere deiner Team-Kategorien angezeigt.',
  nameLabel: 'Vor- & Nachname',
  emailLabel: 'E-Mail',
  phoneLabel: 'Telefon / Mobile',
  clubNameLabel: 'Verein',
  passwordLabel: 'Passwort',
  signInBtn: 'Anmelden',
  signUpBtn: 'Konto erstellen',
  fillDemoBtn: 'Demo-Trainer ausfüllen',
  demoAccountsHeading: 'Demo-Trainer:innen (zum Testen anklicken)',
  demoHint:
    'Demo-Trainerin: sandra.moser@fcbelp.ch · Passwort: trainer2027 (FC Belp FF-14 mit 20 Spielerinnen & D7)',
  invalidLogin: 'E-Mail oder Passwort ungültig.',
  emailExists: 'Für diese E-Mail existiert bereits ein Konto.',
  signOutBtn: 'Abmelden',
  orMagicLinkNote: 'Ein Pitcheetah-Konto gilt gleichzeitig für Trainer- und Organisator-Aufgaben.',
  goToMagicLinkBtn: 'Zur Anmeldung',
  orAccountCardTitle: 'Pitcheetah-Konto für Teams & Stammkader',
  orAccountCardDesc:
    'Mit deinem kostenlosen Pitcheetah-Konto verwaltest du Teams & Stammkader (z. B. 20 Spieler), stellst Spielerlisten per Klick zusammen und filterst Turniere automatisch nach deinen Kategorien.',
  openTrainerAccountBtn: 'Zum Trainer-Konto (Login / Registrieren) →',
  workspaceTitle: 'Mein Trainer-Bereich',
  workspaceSubtitle:
    'Bereite deine Teams und Stammkader vor — sie stehen dir bei jeder Turnier-Spielerliste sofort zur Auswahl.',
  tabTeams: 'Meine Teams',
  tabRegistrations: 'Meine Anmeldungen',
  myTeamsHeading: 'Gespeicherte Teams',
  addTeamBtn: '+ Neues Team erfassen',
  createTeamTitle: 'Neues Trainer-Team anlegen',
  clubLabel: 'Verein',
  teamSuffixLabel: 'Team-Zusatz (optional)',
  teamSuffixPlaceholder: 'z.B. a, orange, Juniorinnen',
  categoryLabel: 'SFV-Kategorie',
  categoryPlaceholder: '— Kategorie wählen —',
  saveTeamBtn: 'Team speichern',
  editTeamBtn: 'Team bearbeiten',
  editTeamModalTitle: 'Team bearbeiten',
  deleteTeamBtn: 'Team löschen',
  deleteTeamConfirmTitle: 'Team und Stammkader löschen?',
  deleteTeamConfirmBody: 'Möchtest du das Team «{team}» inkl. aller gespeicherten Spieler:innen im Stammkader unwiderruflich löschen?',
  tabActiveRegistrations: 'Aktiv',
  tabCancelledRegistrations: 'Annulliert',
  noCancelledRegistrations: 'Keine annullierten Anmeldungen vorhanden.',
  noTeamsTitle: 'Noch keine Teams erfasst',
  noTeamsDesc:
    'Erstelle dein erstes Team mit SFV-Kategorie und erfasse dein Stammkader — so wählst du Spielerlisten künftig per Klick aus.',
  squadHeading: 'Stammkader',
  squadCountBadge: '{count} Spieler:innen',
  addSquadPlayerBtn: '+ Spieler erfassen',
  savePlayerBtn: 'Zum Stammkader hinzufügen',
  firstNameLabel: 'Vorname',
  lastNameLabel: 'Nachname',
  dobLabel: 'Geburtsdatum',
  jerseyLabel: 'Nr.',
  editPlayerBtn: 'Bearbeiten',
  editPlayerModalTitle: 'Spieler bearbeiten',
  saveChangesBtn: 'Speichern',
  cancelEditBtn: 'Abbrechen',
  removePlayerBtn: 'Entfernen',
  noSquadPlayersYet: 'Noch keine Spieler:innen im Stammkader.',
  squadEmptyHint:
    'Erfasse hier alle Spieler:innen deines Teams (z. B. 20 Spieler). Bei einem Turnier wählst du danach einfach die Aufgebotenen aus.',
  autoFilterHint:
    'Deine Startseite filtert automatisch nach deinen Team-Kategorien ({categories}).',
  browseMatchingBtn: 'Passende Turniere anzeigen →',
  noRegistrationsTitle: 'Keine Turnier-Anmeldungen gefunden',
  noRegistrationsDesc:
    'Für deine E-Mail-Adresse liegen aktuell noch keine Turnier-Anmeldungen vor.',
  pickerTitle: 'Aus meinem Stammkader auswählen',
  pickerDesc:
    'Klicke Spieler:innen aus deinem vorbereiteten Stammkader an, um sie direkt für dieses Turnier aufzubieten.',
  pickerTeamSelectLabel: 'Gespeichertes Team',
  pickerSelectedCounter: '{selected} / {max} max. ausgewählt',
  pickerMaxReachedNote:
    'Maximale Kadergrösse ({max}) erreicht. Entferne zuerst jemanden, um weitere Spieler:innen auszuwählen.',
  pickerAddNewToggle: '+ Neuen Spieler zusätzlich erfassen',
  pickerSaveToSquadCheckbox: 'Neuen Spieler ebenfalls im Stammkader des Teams speichern',
  pickerCreateNewPlayerHeading: 'Neuen Spieler erfassen (optional)',
  pickerAddNewPlayerBtn: 'Spieler zur Turnierliste hinzufügen',
  pickerSignInHint:
    'Melde dich mit deinem Pitcheetah-Konto an, um deinen Stammkader einmalig zu erfassen und hier per Klick auszuwählen.',
  pickerNoTeamsHint:
    'Du hast noch kein Team mit Stammkader gespeichert. Erfasse dein Team im Trainer-Bereich, um Spieler:innen hier per Klick auszuwählen.',
  pickerManageTeamsLink: 'Stammkader im Trainer-Bereich verwalten →',
  regSavedTeamPickerLabel: 'Gespeichertes Trainer-Team übernehmen (optional)',
  regSavedTeamManualOption: '— Manuell eingeben —',
  registeredOneTeamBadge: '1 Team angemeldet',
  registeredMultiTeamsBadge: '{count} Teams angemeldet',
  alreadyRegisteredEventNoticeSingle:
    'Du hast für diesen Anlass bereits 1 Team angemeldet:',
  alreadyRegisteredEventNoticeMulti:
    'Du hast für diesen Anlass bereits {count} Teams angemeldet:',
  manageExistingBtn: 'Verwalten →',
  receipt: {
    downloadPdfBtn: 'Quittung herunterladen (PDF)',
    openReceiptBtn: 'Quittung (PDF)',
    viewPrintBtn: 'Quittung ansehen / drucken',
    printBtn: 'Drucken',
    backToPortal: 'Zurück zur Team-Verwaltung',
    availableAfterTournamentNote:
      'Quittung: Sobald das Turnier abgeschlossen ist, kannst du hier die offizielle Quittung als PDF für den Vereinskassier herunterladen.',
    notAvailableTitle: 'Quittung nicht verfügbar',
    notAvailableDesc:
      'Eine Quittung steht erst nach Abschluss des Turniers für bezahlte Teams zur Verfügung.',
    documentTitle: 'Quittung',
    documentSubtitle: 'Zahlungs- und Teilnahmequittung (Turniereinsatz)',
    receiptNumber: 'Quittungs-Nr.',
    issuedDate: 'Ausstellungsdatum',
    organizerLabel: 'Veranstalter',
    eventLabel: 'Anlass',
    venueLabel: 'Ort / Anlage',
    tournamentLabel: 'Turnier',
    categoryLabel: 'SFV-Kategorie',
    dateLabel: 'Turnierdatum',
    teamLabel: 'Team',
    clubLabel: 'Verein',
    coachLabel: 'Teamverantwortliche/r',
    paymentStatusLabel: 'Zahlungsstatus',
    paymentStatusValue: 'Bezahlt',
    amountPaidLabel: 'Betrag bezahlt (Turniereinsatz)',
    confirmationText:
      'Hiermit wird bestätigt, dass das oben genannte Team am Turnier teilgenommen hat und der Turniereinsatz vollständig beglichen wurde.',
    footerNote:
      'Automatisch erstellte Teilnahme- und Zahlungsquittung via Pitcheetah · Ohne Unterschrift gültig.',
  },
};


export const TRAINER_ACCOUNT_I18N: Record<Locale, TrainerAccountStrings> = {
  de,
};

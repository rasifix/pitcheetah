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
  deleteTeamBtn: string;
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
  deleteTeamBtn: 'Team löschen',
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

const fr: TrainerAccountStrings = {
  navLabel: 'Espace entraîneur',
  navLoggedInPrefix: 'Entraîneur',
  eyebrow: 'Mon espace entraîneur',
  authTitle: 'Espace entraîneur — Équipes & effectifs',
  authSubtitle:
    'Connecte-toi avec ton compte Pitcheetah ou crée un compte gratuit pour inscrire tes équipes, préparer tes effectifs et télécharger tes reçus.',
  signInTab: 'Se connecter',
  signUpTab: 'Créer un compte',
  benefitsHeading: 'Fonctionnalités de l’espace entraîneur',
  benefit1Title: 'Préparer l’effectif complet (ex. 20 joueurs)',
  benefit1Desc:
    'Enregistre tous les joueurs d’une équipe une seule fois (date de naissance & n°) puis sélectionne-les en un clic pour chaque tournoi.',
  benefit2Title: 'Gérer tes équipes & catégories ASF',
  benefit2Desc:
    'Crée tes équipes avec leur catégorie ASF officielle et réutilise-les lors des inscriptions et listes de joueurs.',
  benefit3Title: 'Filtre automatique par catégorie',
  benefit3Desc:
    'La page d’accueil filtre automatiquement selon les catégories de tes équipes dès que tu es connecté.',
  nameLabel: 'Prénom & nom',
  emailLabel: 'E-mail',
  phoneLabel: 'Téléphone / Mobile',
  clubNameLabel: 'Club',
  passwordLabel: 'Mot de passe',
  signInBtn: 'Se connecter',
  signUpBtn: 'Créer un compte',
  fillDemoBtn: 'Remplir compte démo entraîneur',
  demoAccountsHeading: 'Comptes entraîneurs démo (cliquer pour remplir)',
  demoHint:
    'Démo : sandra.moser@fcbelp.ch · Mot de passe : trainer2027 (FC Belp FF-14 avec 20 joueuses & D7)',
  invalidLogin: 'E-mail ou mot de passe invalide.',
  emailExists: 'Un compte existe déjà pour cet e-mail.',
  signOutBtn: 'Déconnexion',
  orMagicLinkNote: 'Un seul compte Pitcheetah pour les fonctions entraîneur et organisateur.',
  goToMagicLinkBtn: 'Se connecter',
  orAccountCardTitle: 'Compte Pitcheetah pour équipes & effectifs',
  orAccountCardDesc:
    'Avec ton compte Pitcheetah gratuit, prépare ton effectif (ex. 20 joueurs), sélectionne tes joueurs en un clic et filtre automatiquement les tournois par catégorie.',
  openTrainerAccountBtn: 'Ouvrir l’espace entraîneur →',
  workspaceTitle: 'Mon espace entraîneur',
  workspaceSubtitle:
    'Prépare tes équipes et effectifs complets pour les sélectionner rapidement dans chaque liste de tournoi.',
  tabTeams: 'Mes équipes',
  tabRegistrations: 'Mes inscriptions',
  myTeamsHeading: 'Équipes enregistrées',
  addTeamBtn: '+ Nouvelle équipe',
  createTeamTitle: 'Créer une équipe',
  clubLabel: 'Club',
  teamSuffixLabel: 'Suffixe (optionnel)',
  teamSuffixPlaceholder: 'ex. a, orange, Juniores',
  categoryLabel: 'Catégorie ASF',
  categoryPlaceholder: '— Choisir une catégorie —',
  saveTeamBtn: 'Enregistrer l’équipe',
  deleteTeamBtn: 'Supprimer',
  noTeamsTitle: 'Aucune équipe enregistrée',
  noTeamsDesc:
    'Ajoute ta première équipe avec sa catégorie ASF et son effectif complet pour gagner du temps à chaque tournoi.',
  squadHeading: 'Effectif complet',
  squadCountBadge: '{count} joueurs',
  addSquadPlayerBtn: '+ Ajouter un joueur',
  savePlayerBtn: 'Ajouter à l’effectif',
  firstNameLabel: 'Prénom',
  lastNameLabel: 'Nom',
  dobLabel: 'Date de naissance',
  jerseyLabel: 'N°',
  editPlayerBtn: 'Modifier',
  editPlayerModalTitle: 'Modifier le joueur',
  saveChangesBtn: 'Enregistrer',
  cancelEditBtn: 'Annuler',
  removePlayerBtn: 'Retirer',
  noSquadPlayersYet: 'Aucun joueur dans cet effectif.',
  squadEmptyHint:
    'Enregistre ici tous les joueurs de ton équipe (ex. 20 joueurs). Lors d’un tournoi, coche simplement les convoqués.',
  autoFilterHint:
    'La page d’accueil filtre automatiquement selon tes catégories ({categories}).',
  browseMatchingBtn: 'Voir les tournois correspondants →',
  noRegistrationsTitle: 'Aucune inscription trouvée',
  noRegistrationsDesc:
    'Aucune inscription de tournoi n’est associée à ton adresse e-mail pour le moment.',
  pickerTitle: 'Choisir depuis mon effectif',
  pickerDesc:
    'Coche les joueurs de ton effectif préparé pour les ajouter directement à la liste de ce tournoi.',
  pickerTeamSelectLabel: 'Équipe enregistrée',
  pickerSelectedCounter: '{selected} / {max} max. sélectionnés',
  pickerMaxReachedNote:
    'Effectif maximal du tournoi ({max}) atteint. Retire un joueur pour en sélectionner un autre.',
  pickerAddNewToggle: '+ Ajouter un nouveau joueur',
  pickerSaveToSquadCheckbox: 'Enregistrer aussi ce nouveau joueur dans l’effectif de l’équipe',
  pickerCreateNewPlayerHeading: 'Ajouter un nouveau joueur (optionnel)',
  pickerAddNewPlayerBtn: 'Ajouter à la liste du tournoi',
  pickerSignInHint:
    'Connecte-toi avec ton compte Pitcheetah pour préparer ton effectif une fois et cocher tes joueurs ici en un clic.',
  pickerNoTeamsHint:
    'Aucune équipe avec effectif enregistrée. Crée ton équipe dans ton espace entraîneur pour sélectionner tes joueurs en un clic.',
  pickerManageTeamsLink: 'Gérer mes effectifs →',
  regSavedTeamPickerLabel: 'Utiliser une équipe enregistrée (optionnel)',
  regSavedTeamManualOption: '— Saisie manuelle —',
  registeredOneTeamBadge: '1 équipe inscrite',
  registeredMultiTeamsBadge: '{count} équipes inscrites',
  alreadyRegisteredEventNoticeSingle:
    'Tu as déjà inscrit 1 équipe à cet événement :',
  alreadyRegisteredEventNoticeMulti:
    'Tu as déjà inscrit {count} équipes à cet événement :',
  manageExistingBtn: 'Gérer →',
  receipt: {
    downloadPdfBtn: 'Télécharger le reçu (PDF)',
    openReceiptBtn: 'Reçu (PDF)',
    viewPrintBtn: 'Voir / imprimer le reçu',
    printBtn: 'Imprimer',
    backToPortal: 'Retour à la gestion de l’équipe',
    availableAfterTournamentNote:
      'Reçu : dès la fin du tournoi, tu pourras télécharger ici le reçu officiel en PDF pour le caissier du club.',
    notAvailableTitle: 'Reçu non disponible',
    notAvailableDesc:
      'Un reçu est disponible uniquement après la fin du tournoi pour les équipes payées.',
    documentTitle: 'Reçu',
    documentSubtitle: 'Quittance de paiement et de participation (finance d’inscription)',
    receiptNumber: 'N° de reçu',
    issuedDate: 'Date d’émission',
    organizerLabel: 'Organisateur',
    eventLabel: 'Événement',
    venueLabel: 'Lieu / Installation',
    tournamentLabel: 'Tournoi',
    categoryLabel: 'Catégorie ASF',
    dateLabel: 'Date du tournoi',
    teamLabel: 'Équipe',
    clubLabel: 'Club',
    coachLabel: 'Responsable d’équipe',
    paymentStatusLabel: 'Statut de paiement',
    paymentStatusValue: 'Payé',
    amountPaidLabel: 'Montant payé (finance d’inscription)',
    confirmationText:
      'Nous confirmons par la présente que l’équipe mentionnée ci-dessus a participé au tournoi et que la finance d’inscription a été intégralement réglée.',
    footerNote:
      'Reçu généré automatiquement via Pitcheetah · Valable sans signature.',
  },
};

const en: TrainerAccountStrings = {
  navLabel: 'Coach Workspace',
  navLoggedInPrefix: 'Coach',
  eyebrow: 'My Coach Workspace',
  authTitle: 'Coach Workspace — Teams & Master Squads',
  authSubtitle:
    'Sign in with your Pitcheetah account or create a free account to register teams, prepare full squads once, and download payment receipts.',
  signInTab: 'Sign In',
  signUpTab: 'Create Account',
  benefitsHeading: 'What you can do in your Coach Workspace',
  benefit1Title: 'Prepare full master squads (e.g. 20 players)',
  benefit1Desc:
    'Enter all players in your team once with birth date & jersey number, then pick matchday rosters with a click.',
  benefit2Title: 'Manage teams & SFV categories',
  benefit2Desc:
    'Save your club teams with their official SFV category and reuse them across registrations and player lists.',
  benefit3Title: 'Automatic category filter',
  benefit3Desc:
    'When signed in, the public tournament directory automatically defaults to your saved teams’ categories.',
  nameLabel: 'Full Name',
  emailLabel: 'Email',
  phoneLabel: 'Phone / Mobile',
  clubNameLabel: 'Club Name',
  passwordLabel: 'Password',
  signInBtn: 'Sign In',
  signUpBtn: 'Create Account',
  fillDemoBtn: 'Fill Demo Coach',
  demoAccountsHeading: 'Demo Coaches (click to fill credentials)',
  demoHint:
    'Demo Coach: sandra.moser@fcbelp.ch · Password: trainer2027 (FC Belp FF-14 with 20 players & D7)',
  invalidLogin: 'Invalid email or password.',
  emailExists: 'An account with this email already exists.',
  signOutBtn: 'Sign Out',
  orMagicLinkNote: 'One unified Pitcheetah account for both coaching and organizing tournaments.',
  goToMagicLinkBtn: 'Sign In',
  orAccountCardTitle: 'Pitcheetah Account for Teams & Squads',
  orAccountCardDesc:
    'With your free Pitcheetah account, prepare your full squad (e.g. 20 players), pick tournament rosters in one click, and auto-filter tournaments by your team categories.',
  openTrainerAccountBtn: 'Open Coach Account (Sign In / Sign Up) →',
  workspaceTitle: 'My Coach Workspace',
  workspaceSubtitle:
    'Prepare your club teams and master squads — pick players with one click on every tournament roster.',
  tabTeams: 'My Teams',
  tabRegistrations: 'My Registrations',
  myTeamsHeading: 'Saved Club Teams',
  addTeamBtn: '+ Add Team',
  createTeamTitle: 'Create Coach Team',
  clubLabel: 'Club Name',
  teamSuffixLabel: 'Team Suffix (optional)',
  teamSuffixPlaceholder: 'e.g. a, orange, Girls',
  categoryLabel: 'SFV Category',
  categoryPlaceholder: '— Select Category —',
  saveTeamBtn: 'Save Team',
  deleteTeamBtn: 'Delete Team',
  noTeamsTitle: 'No teams created yet',
  noTeamsDesc:
    'Create your first team with an SFV category and master squad so you can pick tournament rosters with a click.',
  squadHeading: 'Master Squad',
  squadCountBadge: '{count} players',
  addSquadPlayerBtn: '+ Add Player',
  savePlayerBtn: 'Add to Master Squad',
  firstNameLabel: 'First Name',
  lastNameLabel: 'Last Name',
  dobLabel: 'Date of Birth',
  jerseyLabel: '#',
  editPlayerBtn: 'Edit',
  editPlayerModalTitle: 'Edit Player',
  saveChangesBtn: 'Save',
  cancelEditBtn: 'Cancel',
  removePlayerBtn: 'Remove',
  noSquadPlayersYet: 'No players in this master squad yet.',
  squadEmptyHint:
    'Add all players from your team here (e.g. 20 players). For each tournament, simply check the players attending.',
  autoFilterHint:
    'Your home directory automatically filters to your team categories ({categories}).',
  browseMatchingBtn: 'Browse Matching Tournaments →',
  noRegistrationsTitle: 'No tournament registrations found',
  noRegistrationsDesc:
    'There are currently no tournament registrations linked to your email address.',
  pickerTitle: 'Pick from My Master Squad',
  pickerDesc:
    'Check players from your prepared squad to add them directly to this tournament’s player list.',
  pickerTeamSelectLabel: 'Saved Team',
  pickerSelectedCounter: '{selected} / {max} max selected',
  pickerMaxReachedNote:
    'Tournament squad limit ({max}) reached. Uncheck someone first to select additional players.',
  pickerAddNewToggle: '+ Capture a new player',
  pickerSaveToSquadCheckbox: 'Also save this new player to the team’s master squad',
  pickerCreateNewPlayerHeading: 'Capture New Player (optional)',
  pickerAddNewPlayerBtn: 'Add to Tournament Roster',
  pickerSignInHint:
    'Sign in with your Pitcheetah account to prepare your full squad once and pick players here with one click.',
  pickerNoTeamsHint:
    'You haven’t saved a team squad yet. Add your team in the Coach Workspace to pick players here with one click.',
  pickerManageTeamsLink: 'Manage squads in Coach Workspace →',
  regSavedTeamPickerLabel: 'Use Saved Coach Team (optional)',
  regSavedTeamManualOption: '— Enter manually —',
  registeredOneTeamBadge: '1 team registered',
  registeredMultiTeamsBadge: '{count} teams registered',
  alreadyRegisteredEventNoticeSingle:
    'You already have 1 team registered for this event:',
  alreadyRegisteredEventNoticeMulti:
    'You already have {count} teams registered for this event:',
  manageExistingBtn: 'Manage →',
  receipt: {
    downloadPdfBtn: 'Download Receipt (PDF)',
    openReceiptBtn: 'Receipt (PDF)',
    viewPrintBtn: 'View / Print Receipt',
    printBtn: 'Print',
    backToPortal: 'Back to Team Portal',
    availableAfterTournamentNote:
      'Receipt: Once this tournament has finished, you will be able to download the official PDF receipt here for club reimbursement.',
    notAvailableTitle: 'Receipt not available',
    notAvailableDesc:
      'A receipt is only available once the tournament has finished for paid teams.',
    documentTitle: 'Receipt',
    documentSubtitle: 'Payment & Participation Receipt (Entry Fee)',
    receiptNumber: 'Receipt No.',
    issuedDate: 'Issue Date',
    organizerLabel: 'Organizer',
    eventLabel: 'Event',
    venueLabel: 'Venue',
    tournamentLabel: 'Tournament',
    categoryLabel: 'SFV Category',
    dateLabel: 'Tournament Date',
    teamLabel: 'Team',
    clubLabel: 'Club',
    coachLabel: 'Team Responsible',
    paymentStatusLabel: 'Payment Status',
    paymentStatusValue: 'Paid',
    amountPaidLabel: 'Amount Paid (Entry Fee)',
    confirmationText:
      'This confirms that the team listed above participated in the tournament and that the tournament entry fee has been paid in full.',
    footerNote:
      'Automatically generated payment & participation receipt via Pitcheetah · Valid without signature.',
  },
};

export const TRAINER_ACCOUNT_I18N: Record<Locale, TrainerAccountStrings> = {
  de,
  fr,
  en,
};

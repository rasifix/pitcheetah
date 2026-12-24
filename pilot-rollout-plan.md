# Pitcheetah Pilot-Rollout-Plan

**Stand:** 24. Dezember 2026
**Ziel:** Ein kontrollierter Pilot mit eingeladenen Turnierverantwortlichen, dauerhaft gespeicherten Daten und möglichst geringen, transparenten Cloud-Kosten.

## Statuslegende

- ✅ **Erledigt / entschieden**
- 🟡 **Teilweise vorhanden / in Klärung**
- ⬜ **Offen**
- 🚧 **In Arbeit**
- ⛔ **Blockiert**

## Leitplanken und bereits getroffene Entscheidungen

- ✅ Zielplattform ist **Google Cloud Run**.
- ✅ Datenbankziel ist **Firestore mit MongoDB Compatibility**.
- ✅ Laufende Kosten sollen möglichst niedrig bleiben.
- ✅ Öffentliche Besucher sollen praktisch nie auf die Datenbank zugreifen. Öffentliche Ansichten sollen publizierte Snapshots nutzen und cachebar sein.
- ✅ Der erste Rollout ist ein **begrenzter Pilot**, keine offene Einladung an alle Turnierveranstalter.
- ✅ Turnierverantwortliche werden im Pilot per Einladungslink zugelassen.
- ✅ Pilotzugang wird als eigener Arbeitsstrang behandelt; Kontolöschung bleibt ein separater Folgeblock.
- ✅ Neue Pilot-Einladungen werden von Platform Admins aus einem geschützten Admin-Bereich versendet.
- ✅ Platform Admin ist eine globale Zusatzrolle und kann mit Organizer- und Trainerrollen für Events koexistieren.
- ✅ Bestehende Platform Admins können weitere verifizierte Benutzer zu Platform Admins ernennen.
- ✅ Initialer Betreiber wurde über das npm-Bootstrap-Script als Platform Admin eingerichtet; kein öffentlicher Bootstrap-Endpunkt.
- ✅ Trainer dürfen sich weiterhin selbst registrieren und Teams anmelden.
- ✅ Datenschutzerklärung und Nutzungsbedingungen gehören zu den Voraussetzungen für den Einsatz mit echten Daten.
- 🟡 Datenschutzerklärungs-Entwurf ist über den öffentlichen Footer erreichbar; sichtbare `Placeholder`-Markierungen kennzeichnen noch offene Angaben. Rechtliche Prüfung und Vervollständigung bleiben vor echtem Betrieb erforderlich.
- 🟡 AGB-Entwurf ist über den öffentlichen Footer erreichbar; sichtbare `Placeholder`-Markierungen kennzeichnen offene Vertragsregeln. Rechtsprüfung und Vervollständigung stehen vor Inkraftsetzung aus.
- ✅ Bei einer Kontolöschung müssen für alle bestehenden Trainer- und Organizer-Rollen Nachfolger benannt und bestätigt werden. Bis alle Bestätigungen vorliegen, bleibt das Konto aktiv; keine Deaktivierung oder Löschung erfolgt.
- ✅ Nach allen bestätigten Übergaben werden Deaktivierung und Löschung gemeinsam vollzogen; Login, neue Registrierungen und Organisation von Events sind danach gesperrt.
- ✅ Annullierte Turniere erfordern für Organisator und Trainer keine Rollenübergabe. Ihre Turnierdaten werden drei Monate nach Annullierung gelöscht; andere aktive Turniere im selben Event können weiterhin Übergaben erfordern.
- ✅ Sämtliche Eventdaten werden drei Monate nach Eventabschluss gelöscht; historische Eventdaten müssen bei einer Kontolöschung nicht zwingend sofort gelöscht werden, vorbehaltlich rechtlicher Prüfung und möglicher eng begrenzter Aufbewahrungspflichten.
- ✅ Beim Löschen eines gespeicherten Trainer-Kaders werden dessen Spielerdaten sofort gelöscht. Kontolöschung entfernt sämtliche gespeicherten Kaderdaten des Trainers.

## Aktueller Projektstand

- 🟡 Die App hat bereits Einladungen für **Co-Organisatoren eines bestehenden Events**. Das ist nicht dasselbe wie die erforderliche Pilot-Einladung, die jemandem erstmals das Erstellen von Events erlaubt.
- ✅ Pilot-Einladungs- und Platform-Admin-Flüsse sind implementiert; Lint, Test und Build sind erfolgreich. Produktive GCP-Einrichtung steht noch aus.
- 🟡 Die API unterstützt MongoDB über `DB_DRIVER=mongo`; lokale Beispielkonfiguration verwendet jedoch `DB_DRIVER=memory`. Die Verbindung und Kompatibilität mit der gewählten Firestore-MongoDB-Datenbank müssen in einer GCP-Umgebung nachgewiesen werden.
- 🟡 Snapshots können lokal oder in GCS gespeichert werden. Die lokale Beispielkonfiguration ist nicht für Produktion gedacht; Bucket, IAM und Produktionskonfiguration sind noch einzurichten.
- ⬜ Es ist noch nicht bestätigt, dass alle öffentlichen Ansichten ausschließlich Snapshots oder andere cachebare öffentliche Daten verwenden. Das muss vor dem Pilot geprüft werden.
- ⬜ Hosting und Deployment des Web-Frontends, Domain, TLS, CI/CD und Rollback-Verfahren sind noch festzulegen beziehungsweise zu verifizieren.
- ⬜ Datenschutzunterlagen, Nutzungsbedingungen und operative Zuständigkeiten sind noch zu erstellen und zu prüfen.
- ⬜ Eine nutzerinitiierte Kontolöschung mit bestätigter Rollenübergabe vor der gemeinsamen Deaktivierung und Löschung ist noch nicht umgesetzt.
- ⬜ Die bisherige 7-Tage-Spielerlistenlöschung im Produkt muss auf die neue 3-Monats-Frist und vollständige Eventdatenlöschung umgestellt werden.
- ✅ Pilotzugangs-APIs und Admin-Oberfläche sind implementiert. Der API-Vertrag wurde vom Nutzer freigegeben. Der Bootstrap-Befehl wurde für den initialen Betreiber ausgeführt.

## Rollout-Phasen und Abnahmekriterien

### 1. Pilotzugang, Platform Admin und Produktregeln

- ✅ Use Cases, Admin-UI und Pilotumfang für Einladungen, User-/Rollenübersicht und Admin-Ernennung spezifiziert.
- ✅ Initial-Admin-Optionen dokumentiert; Empfehlung ist einmaliger IAM-geschützter Bootstrap nach regulärer Registrierung und E-Mail-Verifizierung.
- ✅ Pilot-Einladung ist von Co-Organisator-Einladung getrennt, an eine E-Mail gebunden, einmalig, widerrufbar und standardmässig 14 Tage gültig (konfigurierbar 1–30 Tage).
- ✅ Initialer Betreiber und konkrete Bootstrap-Variante sind festgelegt und der Bootstrap wurde ausgeführt.
- ✅ Einladungslink führt durch Registrierung oder Anmeldung. Nur nach E-Mail-Abgleich und einmaliger Annahme wird `canCreateEvents` erteilt; keine Eventmitgliedschaft oder Platform-Admin-Rolle wird dadurch vergeben.
- ✅ Backend erzwingt `canCreateEvents` bei jeder Event-Erstellung; Platform Admin allein gewährt keine Eventanlage.
- ✅ Erster Platform Admin wird über `npm run bootstrap:platform-admin` mit `BOOTSTRAP_PLATFORM_ADMIN_EMAIL` aus einem geschützten Ausführungskontext ernannt. Der Job verlangt ein bestehendes verifiziertes Konto und bricht ab, wenn bereits ein Platform Admin existiert.
- ✅ Trainer-Selbstregistrierung und Teamregistrierung funktionieren unabhängig von der Organizer-Einladung.
- ✅ Regressionstests decken Einlösung, Wiederverwendung, unberechtigte Event-Erstellung, Admin-Ernennung sowie abgelaufene/widerrufene Einladungen, E-Mail-Konflikte und Mailversandfehler ab.
- ✅ Benutzer-/Rollenverzeichnis zeigt Konten, globale Platform-Admin-/Event-Erstellungsrechte sowie Organizer-/Trainerrollen je Event; private Spielerinformationen und Telefonnummern werden nicht ausgegeben.
- ✅ Platform Admin kann weitere verifizierte Benutzer ernennen; Ernennung wird auditierbar protokolliert.
- ✅ Einladungen und Admin-Ernennungen werden auditierbar protokolliert; Admin-Ansichten enthalten keine Spielerdaten oder Geburtsdaten.
- ✅ Es gibt keine bestehenden Konten oder Events, die für den Pilot freigeschaltet werden müssen.

**Abnahme:** Nicht eingeladene Konten können kein Event anlegen. Eingeladene Personen können nach erfolgreicher Annahme ein Event anlegen. Bestehende Co-Organisator-Einladungen bleiben getrennt und funktionieren weiterhin. Platform Admins sehen die Benutzer-/Rollenübersicht und können weitere Admins ernennen, ohne Event- oder Trainerrollen zu überschreiben.

### 2. Spezifikation und API-Prüfung

- ✅ Use Cases, MVP-Scope, Personas, UI-Spezifikation und OpenAPI-Vertrag für Pilotzugang aktualisiert.
- ✅ API-Vertrag (`specs/api/openapi.yaml`, `specs/api/README.md`) wurde als Draft v3 ausgearbeitet und vom Nutzer zur Implementierung freigegeben.
- ✅ Backend-Endpunkte, Berechtigungsprüfung, Admin-Oberfläche und Bootstrap-Befehl wurden nach Freigabe umgesetzt.
- ✅ Lint, vollständige Test-Suite und Produktionsbuild sind erfolgreich.

**Abnahme:** Spezifikation und API-Vertrag sind geprüft; Änderungen an Einladungen und Autorisierung sind implementiert und automatisiert geprüft.

### 3. Öffentliche Daten und Datenbankzugriffe

- ✅ Öffentliche Verzeichnisse, Events, Turniere, Spielpläne, Resultate und TV-Ansichten auf ihre Datenquellen geprüft; öffentliche Ansichten nutzen Snapshot-Queries.
- 🟡 Öffentliche Seiten laden publizierte Snapshots. Für Produktion muss `VITE_SNAPSHOT_BASE_URL` beim Web-Build auf den direkten GCS-Snapshot-Prefix zeigen; diese Produktionskonfiguration steht noch aus.
- ✅ Öffentliche Seitenaufrufe lesen Snapshot-Dateien und lösen keine regulären Event-/Turnier-DB-Abfragen aus.
- ✅ Alle öffentlichen Snapshot-Projektionen verwenden explizite Feld-Allowlisten für Events, Turnierregeln, Teams, Gruppen, Matches und Match-Slots. Regressionstests weisen gespeicherte Zusatzfelder und Geburtsdaten als nicht öffentlich nach.
- 🟡 Cache-Control und ETag/304-Verhalten sind für alle drei lokalen Snapshot-Routen geprüft. Snapshot-Aktualisierungspfade wurden auditiert; manuelle Turnier-Anmeldungen aktualisieren nun ebenfalls den veröffentlichten Turnier-Snapshot. GCS-Verhalten muss in der Produktionsumgebung noch bestätigt werden.
- ⬜ DB-Abfragen für Organizer- und Traineransichten zählen und gegebenenfalls bündeln oder kurzzeitig cachen.
- 🟡 Fehlender Snapshot liefert `404 NOT_FOUND`. Veraltete Snapshots, fehlgeschlagene Aktualisierung und temporäre GCS-Ausfälle müssen noch in einer geeigneten Umgebung geprüft werden.

**Abnahme:** Ein Last- beziehungsweise Browser-Test mit vielen anonymen Abrufen erhöht die Datenbank-Read-Metriken nicht proportional zur Besucherzahl. Datenschutztests bestätigen, dass private Spielerdaten nicht in öffentlichen Projektionen auftauchen.

### 4. GCP-Produktionsumgebung und Kostenkontrolle

- ✅ GCP-Projekt `pitcheetah`, Billing-Konto `Pitcheetah Billing` und Region `europe-west6` sind festgelegt; die benötigten GCP-APIs wurden aktiviert. Firebase ist dem Projekt hinzugefügt, die Hosting-Site `pitcheetah.web.app` besteht.
- 🟡 Firestore Enterprise mit aktiviertem MongoDB-kompatiblem Datenzugriff besteht in `europe-west6`; Produktionsverbindung, IAM und Secret Manager müssen noch eingerichtet und geprüft werden.
- ⬜ Cloud Run API auf request-based Abrechnung und Skalierung auf null setzen; keine Mindestinstanzen konfigurieren.
- ⬜ Cloud Run per GitHub-Actions-Deployment mit `min=0` und `max=2` konfigurieren. Das Maximum begrenzt Kapazität, ist aber keine harte Kostengrenze und kann die Verfügbarkeit bei Lastspitzen einschränken.
- ✅ Dedizierter GCS-Bucket `pitcheetah-public-snapshots-pitcheetah` in `europe-west6` ist öffentlich lesbar und für Browser-GET/HEAD konfiguriert; API-Runtime kann Objekte verwalten. Der Bucket ist für öffentliche Snapshotdaten vorgesehen.
- ⬜ Für Firestore tägliche Read-/Write-Units und dokumentierte Nutzung beobachten; Monitoring-Metriken enthalten unter anderem `api/billable_read_units` und `api/billable_write_units`.
- ⬜ Cloud Monitoring Dashboard und Alarme für Cloud Run Request-Anzahl, Instanzen, Laufzeit, Fehler/Latenz sowie Firestore Read-/Write-Units einrichten.
- ✅ Projektbezogenes monatliches Billing-Budget von 20 CHF mit Benachrichtigungen bei 50 %, 75 %, 90 % und 100 % angelegt. Budgetwarnungen stoppen die Ausgaben nicht; Abrechnungsdaten können verzögert eintreffen.
- 🟡 GitHub Actions ist der ausschliessliche Weg für Produktions-Deployments. OIDC ist auf `rasifix/pitcheetah` und `main` beschränkt; Deployer- und Runtime-Service-Accounts sowie deren Berechtigungen sind eingerichtet. Workflow und `min=0`/`max=2` sind lokal vorbereitet; Brevo-Key und erster CI/CD-Deploy stehen noch aus.
- ⬜ Kosten für GCS, Netzwerk, Logs, Builds/Artifact Registry und Firestore-Backups gesondert berücksichtigen.
- ⬜ Backup- und Wiederherstellungsziel festlegen, Backup-Kosten prüfen und Wiederherstellung praktisch testen.
- ⬜ Cloud Run-Logs auf notwendige Inhalte und angemessene Aufbewahrung begrenzen; keine Passwörter, Tokens oder unnötigen Spielerdaten protokollieren.

**Abnahme:** Keine ungewollten Mindestinstanzen; Instanzmaximum und Budgetalarme aktiv; DB- und API-Metriken sichtbar; Backup aus einer Sicherung erfolgreich wiederhergestellt; Kostenstellen im Billing nachvollziehbar.

### 5. Datenschutz, Bedingungen und Betrieb

- ⬜ Dateninventar erstellen: Konten, Coaches, Spielerlisten inklusive Geburtsdaten, Registrierungen, Turnierdaten, Logs und Snapshotdaten.
- ✅ Trainer-Kader und Eventdaten sind mit getrennten Zwecken und Löschregeln dokumentiert. Trainer-Kader werden beim Kontolöschen entfernt; Eventdaten werden drei Monate nach Eventabschluss bereinigt. Produktions-Scheduler und Löschlauf müssen noch eingerichtet und überwacht werden.
- ⬜ Datenschutzhinweis erklärt, dass Spielerdaten nie per E-Mail versendet werden und Speaker/Scorekeeper im Turnierkontext ausschliesslich Spielerdaten ohne Geburtsdatum sehen.
- ✅ Kontolöschung als Produktanforderung dokumentiert: bestätigte Übergabe sämtlicher Organizer-/Trainer-Rollen zuerst; bis dahin bleibt das Konto aktiv. Danach werden Deaktivierung und Löschung gemeinsam vollzogen und alle gespeicherten Trainer-Kader entfernt.
- ✅ Eventdaten-Aufbewahrung von drei Monaten nach Eventabschluss dokumentiert und im API-Löschlauf umgesetzt. Kontolöschung entfernt historische Turnierdaten nicht zwingend vor Ablauf dieser Frist; allfällige notwendige Restaufbewahrung ist zu begründen, zu beschränken und rechtlich zu prüfen.
- ⬜ Rollen und Verantwortlichkeiten zwischen Pitcheetah-Betreiber und Turnierveranstaltern festlegen, insbesondere für von Veranstaltern eingegebene Spieler- und Kontaktdaten.
- ⬜ Datenschutzerklärung mit Zwecken, Rechtsgrundlagen, Empfängern/Auftragsbearbeitern, Speicherfristen, Betroffenenrechten, Löschprozess und Kontaktangaben erstellen.
- ⬜ Nutzungsbedingungen für Veranstalter und Trainer erstellen: zulässige Nutzung, Verantwortlichkeit für Eingaben, Regeln zu Minderjährigendaten, Verfügbarkeit, Support und Haftung.
- ⬜ Rechts-/Datenschutzprüfung für die Schweiz und den konkreten Einsatz mit Minderjährigendaten organisieren.
- ⬜ Datenschutzerklärung und Bedingungen im Produkt vor Registrierung beziehungsweise Nutzung zugänglich machen und relevante Zustimmungsvorgänge nachvollziehbar dokumentieren.
- ⬜ Lösch-, Auskunfts- und Datenschutzvorfall-Prozess sowie verantwortliche Kontaktperson festlegen.
- ⬜ Supportweg und Zuständigkeit während Turniertagen definieren.

**Abnahme:** Texte sind geprüft, im Produkt verlinkt und die betrieblichen Prozesse haben benannte Verantwortliche.

### 6. Pilotbetrieb und Freigabe

- ⬜ Kleine Gruppe von Turnierverantwortlichen und Events für den Pilot auswählen.
- ⬜ Testumgebung mit realistischem Ablauf durchspielen: Einladung, Anmeldung, Eventanlage, Veröffentlichung, Trainerregistrierung, Resultate, E-Mails und Löschung.
- ⬜ Kritische Nutzerwege auf Mobilgeräten und am Spieltag testen.
- ⬜ Monitoring und Kosten vor Pilotstart als Ausgangswert dokumentieren.
- ⬜ Pilot mit erreichbarer technischer Ansprechperson begleiten und Fehler/Rückmeldungen in einem priorisierten Backlog sammeln.
- ⬜ Nach jedem Pilotturnier Kosten, API-/DB-Nutzung, Ausfälle, Supportaufwand und Datenschutzfragen auswerten.
- ⬜ Entscheidung über breitere Freigabe anhand der Abnahmekriterien dokumentieren.

**Abnahme:** Pilotverantwortliche können Turniere selbstständig betreiben, öffentliche Nutzung verursacht keine proportionalen DB-Lesezugriffe, Support-/Wiederherstellungsabläufe sind erprobt und es bestehen keine offenen kritischen Datenschutz- oder Sicherheitsmängel.

### Separater Folgeblock: Kontolöschung (Produktumsetzung abgeschlossen, Betriebs- und Rechtsprüfung offen)

- ✅ Für jede bestehende Trainer- und Organizer-Rolle auf nicht annullierten Turnieren wird ein Nachfolger festgelegt und muss ausdrücklich annehmen. Bis alle Bestätigungen vorliegen, bleibt das Konto aktiv; weder Deaktivierung noch Löschung.
- ✅ Nach allen bestätigten Übergaben werden Rollen übertragen und das Konto gelöscht. Ein Support-/Eskalationspfad für fehlenden oder ablehnenden Nachfolger bleibt festzulegen.
- ✅ Rollenübergaben übertragen Organisatorzugriff und relevante Registrierungsbezüge; Spielerdaten werden nur im Ziel-Eventkontext verarbeitet.
- ✅ Einzelnes Trainer-Kader wird beim Löschen sofort entfernt; Kontolöschung entfernt sämtliche gespeicherten Kaderdaten des Trainers.
- ✅ API-Löschlauf entfernt drei Monate nach Eventabschluss sämtliche Eventdaten inklusive Spielerlisten, Registrierungen, Spielpläne, Resultate und Snapshots. Individuell annullierte Turniere werden drei Monate nach Annullierung gelöscht. Produktions-Scheduler muss noch eingerichtet werden.
- ⬜ Historische Turnierdaten bei Kontolöschung nicht zwingend sofort löschen; bis zum geplanten Purge personenbezogene Bezüge entfernen/einschränken, soweit möglich und rechtlich zulässig. Prüfen und dokumentieren, welche Konto-, Session-, Einladung- und Nachweisdaten gelöscht, anonymisiert oder befristet aufbewahrt werden.
- ⬜ Review mit Schweizer Datenschutzrecht klären, ob zwingende Rollenübergabe die Bearbeitungsfrist eines konkreten Löschbegehrens begrenzen muss und welche Ausnahmen für gesetzliche Pflichten/Ansprüche gelten.

**Abnahme:** Nutzer kann Kontolöschung selbst starten. Bis zur Annahme sämtlicher Rollenübergaben bleibt das Konto aktiv. Danach werden Deaktivierung und Löschung gemeinsam vollzogen und gespeicherte Kaderdaten entfernt. Eventdaten werden spätestens drei Monate nach Eventabschluss gelöscht, abgesehen von einer eng dokumentierten und rechtlich geprüften Ausnahme.

## Kostenkontroll-Dashboard: empfohlene Signale

| Bereich | Zu beobachten | Reaktion bei auffälligem Anstieg |
|---|---|---|
| Cloud Run | Requests, Instanzanzahl, abrechenbare Instanzzeit, CPU-/RAM-Nutzung, gesendete Bytes | Trafficquelle und API-Pfade prüfen; Maximalinstanzen und Ressourcen prüfen |
| Firestore MongoDB Compatibility | Billable Read Units, Billable Write Units, Operationen und Latenz | Abfragende Routen identifizieren; öffentliche Pfade und Abfragehäufigkeit prüfen |
| Öffentliche Auslieferung | GCS-Bytes, Cache-Hit-Verhalten, Snapshot-Fehler | Cache-Regeln und Snapshot-Größe prüfen; unnötige Neupublikationen reduzieren |
| Gesamtkosten | Kosten nach Projekt, Dienst und Labels; Budgetwarnungen | Billing-Export/Ansicht prüfen und Ursache zuordnen; Warnung ist kein automatischer Stopp |
| Logs und Deployments | Logvolumen/-aufbewahrung, Image-Speicher und Build-Aktivität | Log-Level und Retention prüfen; nicht benötigte Images entfernen |

## Vor Pilotstart verbindliche Freigabepunkte

1. ⬜ Einladungsberechtigung ist serverseitig umgesetzt und geprüft.
2. ⬜ API- und Produktspezifikationen sind aktualisiert; API-Änderungen haben die vorgeschriebene Nutzerfreigabe erhalten.
3. ⬜ Öffentliche Datenpfade verwenden geprüfte, datenschutzkonforme Snapshots.
4. ⬜ Cloud Run, Firestore und GCS sind produktiv konfiguriert und beobachtbar.
5. ⬜ Budgetalarme, Instanzlimit und Backup-/Restore-Verfahren sind aktiv beziehungsweise getestet.
6. ⬜ Datenschutzerklärung und Nutzungsbedingungen sind geprüft und veröffentlicht.
7. ⬜ Pilotgruppe, Supportkontakt und Eskalationsweg sind festgelegt.

## Offene Entscheidungen

- ⬜ Wer darf Pilot-Einladungen erstellen und versenden?
- ⬜ Sind Einladungslinks immer an eine konkrete E-Mail-Adresse gebunden und einmalig, oder soll ein Verantwortlicher mehrere Personen einladen können?
- ⬜ Wie werden bestehende Konten und Events für den Pilot behandelt?
- ⬜ Welche GCP-Region, Domain und Frontend-Auslieferung werden verwendet?
- ⬜ Welches monatliche Warnbudget und welche maximalen Cloud-Run-Instanzen gelten für den Pilot?
- 🟡 Für sämtliche Eventdaten sind drei Monate ab Eventabschluss festgelegt. Fristen für Konto-, Einladungs-, Sicherheits-, Backup- und Nachweisdaten sind noch zu bestimmen.
- ⬜ Wer ist während des Pilots rechtlich/organisatorisch Betreiber und Datenschutzkontakt?

## Technische Referenzen

- [Cloud Run Monitoring](https://docs.cloud.google.com/run/docs/monitoring)
- [Cloud Run Maximalinstanzen](https://docs.cloud.google.com/run/docs/configuring/max-instances)
- [Firestore MongoDB Compatibility Monitoring](https://docs.cloud.google.com/firestore/mongodb-compatibility/docs/use-monitoring-dashboard)
- [Cloud Billing Budgets und Alarme](https://docs.cloud.google.com/billing/docs/how-to/budgets)
- [Firestore MongoDB Compatibility Backups](https://docs.cloud.google.com/firestore/mongodb-compatibility/docs/backups)

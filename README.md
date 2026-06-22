# FX Terminal — Desktop-App

Native Desktop-Huelle (Electron) fuer dein Trading-Dashboard. Die App wird **lokal installiert**, laedt aber das **Live-Deployment** — dadurch sind alle Daten live und alle Funktionen **identisch zur Website**, ohne dass das Node-/Python-Backend lokal nachgebaut werden muss.

Standard-URL: `https://tradingdashbord-production.up.railway.app`
(aenderbar — siehe Abschnitt *Konfiguration*)

---

## Was die App kann

- Installierbar als native App (Windows `.exe`, macOS `.dmg`) mit eigenem Icon und Start-Menue-/Dock-Eintrag
- Login bleibt erhalten (persistente Session ueber Neustarts hinweg)
- Externe Links (z. B. fremde Webseiten) oeffnen automatisch im Standard-Browser
- Stripe-Checkout/-Portal und Google-Login laufen in der App weiter (kein Flow-Abbruch)
- Offline-Seite mit automatischem Reconnect, wenn keine Verbindung besteht
- Fenstergroesse/-position wird gemerkt
- Menue: Neu laden, Hart neu laden, Zoom, Vollbild, Dashboard-URL aendern, Entwicklertools

---

## Voraussetzungen

- [Node.js](https://nodejs.org) Version 18 oder neuer (du hast bereits Node 22)
- Internetverbindung beim ersten `npm install` (laedt die Electron-Binaries)

---

## Schnellstart (lokal testen, ohne Installer)

```powershell
cd "C:\Users\lutzk\Desktop\Claude Cowork\Projekte\fx-terminal-desktop"
npm install
npm start
```

`npm start` oeffnet die App sofort im Entwicklungsmodus.

---

## Installer bauen

### Windows (.exe)

Auf deinem Windows-Rechner:

```powershell
cd "C:\Users\lutzk\Desktop\Claude Cowork\Projekte\fx-terminal-desktop"
npm install
npm run dist:win
```

Ergebnis liegt danach in `release\` — z. B. `FX Terminal Setup 1.0.0.exe`.
Das ist der herunterladbare/weitergebbare Installer. Doppelklick installiert die App inkl. Desktop- und Start-Menue-Verknuepfung.

### macOS (.dmg)

> **Wichtig:** Ein macOS-`.dmg` muss **auf einem Mac** gebaut werden — Windows kann keine gueltige Mac-App signieren/verpacken. Auf einem Mac:

```bash
cd fx-terminal-desktop
npm install
npm run dist:mac
```

Ergebnis: `release/FX Terminal-1.0.0.dmg` (universal: Intel + Apple Silicon).

> Ohne Apple-Developer-Account ist das `.dmg` unsigniert — beim ersten Start muss man es per Rechtsklick → *Oeffnen* freigeben. Fuer eine signierte/notarisierte Version braucht es ein Apple-Developer-Programm ($99/Jahr).

### Beide auf einmal (nur auf Mac sinnvoll)

```bash
npm run dist
```

---

## Konfiguration

Die geladene URL steht in `src/config.js` (`DEFAULT_URL`).

Schnell ueberschreiben — ohne Rebuild:

- **In der App:** Menue → *Ansicht* → *Dashboard-URL aendern…*
- **Per Umgebungsvariable** (z. B. fuer lokale Entwicklung gegen `localhost:3001`):

  ```powershell
  $env:FX_TERMINAL_URL="http://localhost:3001"; npm start
  ```

Wenn sich die Railway-Domain dauerhaft aendert, einfach `DEFAULT_URL` in `src/config.js` anpassen und neu bauen.

---

## Projektstruktur

```
fx-terminal-desktop/
├── package.json        # Abhaengigkeiten + electron-builder Konfiguration
├── build/
│   ├── icon.ico        # Windows-Icon
│   ├── icon.icns       # macOS-Icon
│   └── icon.png        # 512px Basis-Icon
└── src/
    ├── main.js         # Electron Main-Prozess (Fenster, Menue, Routing)
    ├── preload.js      # sichere Renderer-Bruecke
    ├── config.js       # URL + Fenster-Einstellungen
    └── offline.html    # Fallback-Seite ohne Verbindung
```

---

## Hinweise zur Architektur

Diese App ist bewusst eine **Huelle um das Live-Dashboard**, kein lokaler Backend-Klon:

- **Vorteil:** immer aktuell, alle Live-Daten, keine API-Keys auf fremden Rechnern, identisch zur Website, eine einzige Codebasis fuer Web + Desktop.
- **Voraussetzung:** Internetverbindung (bei einem Trading-Terminal mit Live-Daten ohnehin notwendig).

Soll spaeter ein echter Offline-Modus mit lokalem Backend her, ist das ein eigenes, deutlich groesseres Projekt (Node + Python + DB buendeln).

---

## Verteilung & Download-Button (GitHub Releases + Auto-Build)

Die Download-Buttons auf der Dashboard-Startseite zeigen auf **GitHub Releases**.
Ein GitHub-Actions-Workflow baut bei jedem Versions-Tag automatisch den
Windows-`.exe` UND den macOS-`.dmg` (universal) — du brauchst keinen Mac.

Download-Links (fest, immer die neueste Version):

- Windows: `https://github.com/u1655629528-oss/fx-terminal-desktop/releases/latest/download/FX-Terminal-Setup.exe`
- macOS:   `https://github.com/u1655629528-oss/fx-terminal-desktop/releases/latest/download/FX-Terminal.dmg`

### Einmalige Einrichtung

1. **Neues GitHub-Repo anlegen:** `fx-terminal-desktop` unter dem Account `u1655629528-oss`
   (oeffentlich, damit die Download-Links ohne Login funktionieren).
2. **Diesen Ordner pushen:**

   ```powershell
   cd "C:\Users\lutzk\Desktop\Claude Cowork\Projekte\fx-terminal-desktop"
   git init
   git add .
   git commit -m "FX Terminal Desktop v1.0.0"
   git branch -M main
   git remote add origin https://github.com/u1655629528-oss/fx-terminal-desktop.git
   git push -u origin main
   ```

3. **Release ausloesen** (baut Windows + Mac und legt das Release automatisch an):

   ```powershell
   git tag v1.0.0
   git push origin v1.0.0
   ```

   Den Fortschritt siehst du im Repo unter dem Tab **Actions**. Nach ~5–10 Minuten
   liegen `FX-Terminal-Setup.exe` und `FX-Terminal.dmg` im Release — und die
   Download-Buttons im Dashboard funktionieren.

### Neue Version veroeffentlichen

1. `version` in `package.json` erhoehen (z. B. `1.0.1`).
2. Commit + Tag pushen:

   ```powershell
   git commit -am "v1.0.1"
   git tag v1.0.1
   git push origin main --tags
   ```

Die Buttons (`/releases/latest/download/...`) zeigen automatisch auf die neueste Version.

> Hinweis macOS: ohne Apple-Developer-Account ist das `.dmg` unsigniert — der erste
> Start erfolgt per Rechtsklick → *Oeffnen*. Notarisierung waere ein spaeterer Zusatzschritt.

### Wenn sich der Repo-Name/Owner aendert

Drei Stellen anpassen:
- `package.json` → `build.publish` (owner/repo)
- `public/index.html` (Dashboard) → die zwei Download-Links + der "Alle Downloads"-Link
- diese README

---

## Auto-Update

Die App aktualisiert sich selbst ueber GitHub Releases (`electron-updater`):

- Beim Start (und danach alle 6 Stunden) prueft die installierte App, ob ein
  Release mit **hoeherer Versionsnummer** existiert.
- Falls ja, wird es im Hintergrund geladen. Danach erscheint ein Hinweis
  „Jetzt neu starten" — beim Neustart ist die neue Version aktiv. Wer „Spaeter"
  waehlt, bekommt das Update beim naechsten Beenden installiert.
- Manuelle Pruefung jederzeit im Menue: **Ansicht → Nach Updates suchen…**

**Wichtig:** Auto-Update reagiert auf **neue Releases (Versionsnummern)**, nicht
auf jeden git-Push. Eine neue Version verteilst du so:

1. `version` in `package.json` erhoehen (z. B. `1.0.0` → `1.0.1`).
2. Commit + Tag pushen:

   ```powershell
   git commit -am "v1.0.1"
   git tag v1.0.1
   git push origin main --tags
   ```

3. GitHub Actions baut, das Release entsteht, und alle installierten Apps
   ziehen das Update automatisch.

### Zwei Einschraenkungen

- **Erstmaliger Sprung:** Die bereits installierte `v1.0.0` enthielt den Updater
  noch nicht. Diese eine Version muss einmalig manuell durch die naechste ersetzt
  werden (neu herunterladen). Ab dann laeuft Auto-Update automatisch.
- **macOS braucht Code-Signierung:** Unsignierte Mac-Apps koennen sich technisch
  **nicht** selbst aktualisieren (Apple-Sicherheitsmechanismus). Auf Windows
  funktioniert Auto-Update auch ohne Signierung. Fuer echtes Mac-Auto-Update
  ist ein Apple-Developer-Account ($99/Jahr) + Signierung/Notarisierung noetig;
  bis dahin laden Mac-Nutzer neue Versionen manuell ueber den Button.

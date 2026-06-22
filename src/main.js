// =============================================================
//  FX Terminal — Electron Main-Prozess
// -------------------------------------------------------------
//  Native Desktop-Huelle, die das Live-Dashboard laedt.
//  - Persistente Session (Login bleibt zwischen Starts erhalten)
//  - Externe Links oeffnen im Standard-Browser
//  - Offline-Fallback-Seite mit Retry
//  - Fenstergroesse/-position wird gemerkt
//  - Menue mit Reload / Zoom / Vollbild / URL aendern
// =============================================================

const { app, BrowserWindow, shell, Menu, dialog, session, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const config = require("./config");

// --- nur eine Instanz erlauben ---------------------------------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

let mainWindow = null;
let currentUrl = config.APP_URL;

// --- persistenter State (Fenster + zuletzt genutzte URL) -------
function stateFile() {
  return path.join(app.getPath("userData"), "window-state.json");
}

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(stateFile(), "utf8"));
  } catch {
    return {};
  }
}

function saveState(state) {
  try {
    fs.writeFileSync(stateFile(), JSON.stringify(state, null, 2));
  } catch (e) {
    console.error("[State] konnte nicht gespeichert werden:", e.message);
  }
}

// --- pruefen ob eine URL intern geoeffnet werden darf ----------
function isInternal(targetUrl) {
  try {
    const host = new URL(targetUrl).hostname;
    return config.ALLOWED_INTERNAL_HOSTS.some(
      (h) => host === h || host.endsWith("." + h)
    );
  } catch {
    return false;
  }
}

// --- Offline-Fallback laden ------------------------------------
function showOffline() {
  if (!mainWindow) return;
  mainWindow.loadFile(path.join(__dirname, "offline.html"));
}

// --- Hauptfenster erstellen ------------------------------------
function createWindow() {
  const state = loadState();
  if (state.lastUrl) currentUrl = state.lastUrl;

  mainWindow = new BrowserWindow({
    width: state.width || config.WINDOW.width,
    height: state.height || config.WINDOW.height,
    x: state.x,
    y: state.y,
    minWidth: config.WINDOW.minWidth,
    minHeight: config.WINDOW.minHeight,
    backgroundColor: config.WINDOW.backgroundColor,
    title: "FX Terminal",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  if (state.maximized) mainWindow.maximize();

  // Inhalte laden
  mainWindow.loadURL(currentUrl);

  mainWindow.once("ready-to-show", () => mainWindow.show());

  // Externe Links im Standard-Browser oeffnen
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isInternal(url)) {
      return { action: "allow" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  // In-Page-Navigation zu fremden Domains -> extern oeffnen
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isInternal(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Offline-Erkennung: Laden fehlgeschlagen -> Fallback
  mainWindow.webContents.on(
    "did-fail-load",
    (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      // -3 = ABORTED (z.B. durch Redirect) ignorieren
      if (isMainFrame && errorCode !== -3) {
        console.error("[Load] fehlgeschlagen:", errorCode, errorDescription);
        showOffline();
      }
    }
  );

  // Fenster-State speichern
  const persist = () => {
    if (!mainWindow) return;
    const bounds = mainWindow.getBounds();
    saveState({
      ...bounds,
      maximized: mainWindow.isMaximized(),
      lastUrl: currentUrl
    });
  };
  mainWindow.on("close", persist);
  mainWindow.on("resize", persist);
  mainWindow.on("move", persist);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// --- erneut versuchen, die Live-URL zu laden -------------------
function reloadLive() {
  if (mainWindow) mainWindow.loadURL(currentUrl);
}

// --- URL aendern (Dialog) --------------------------------------
async function changeUrl() {
  if (!mainWindow) return;
  // Schlichter Prompt via Renderer (kein natives Input-Dialog in Electron)
  const result = await mainWindow.webContents.executeJavaScript(
    `window.prompt("URL des Dashboards eingeben:", ${JSON.stringify(currentUrl)})`,
    true
  ).catch(() => null);

  if (result && /^https?:\/\//i.test(result)) {
    currentUrl = result.trim();
    reloadLive();
  } else if (result !== null) {
    dialog.showMessageBox(mainWindow, {
      type: "warning",
      message: "Ungueltige URL — muss mit http:// oder https:// beginnen."
    });
  }
}

// --- Anwendungsmenue -------------------------------------------
function buildMenu() {
  const isMac = process.platform === "darwin";

  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about", label: "Ueber FX Terminal" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit", label: "FX Terminal beenden" }
            ]
          }
        ]
      : []),
    {
      label: "Datei",
      submenu: [isMac ? { role: "close" } : { role: "quit", label: "Beenden" }]
    },
    {
      label: "Bearbeiten",
      submenu: [
        { role: "undo", label: "Rueckgaengig" },
        { role: "redo", label: "Wiederholen" },
        { type: "separator" },
        { role: "cut", label: "Ausschneiden" },
        { role: "copy", label: "Kopieren" },
        { role: "paste", label: "Einfuegen" },
        { role: "selectAll", label: "Alles auswaehlen" }
      ]
    },
    {
      label: "Ansicht",
      submenu: [
        {
          label: "Neu laden",
          accelerator: "CmdOrCtrl+R",
          click: reloadLive
        },
        {
          label: "Hart neu laden",
          accelerator: "CmdOrCtrl+Shift+R",
          click: () => mainWindow && mainWindow.webContents.reloadIgnoringCache()
        },
        { type: "separator" },
        { role: "zoomIn", label: "Vergroessern" },
        { role: "zoomOut", label: "Verkleinern" },
        { role: "resetZoom", label: "Zoom zuruecksetzen" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Vollbild" },
        { type: "separator" },
        {
          label: "Dashboard-URL aendern…",
          click: changeUrl
        },
        {
          label: "Entwicklertools",
          accelerator: isMac ? "Alt+Cmd+I" : "Ctrl+Shift+I",
          click: () => mainWindow && mainWindow.webContents.toggleDevTools()
        }
      ]
    },
    {
      label: "Fenster",
      submenu: [
        { role: "minimize", label: "Minimieren" },
        { role: "zoom", label: "Zoomen" },
        ...(isMac ? [{ type: "separator" }, { role: "front" }] : [{ role: "close", label: "Schliessen" }])
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// --- App-Lifecycle ---------------------------------------------
app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  // Persistente Default-Session sorgt dafuer, dass Login-Cookies
  // ueber App-Neustarts hinweg erhalten bleiben.
  session.defaultSession.setSpellCheckerEnabled(false);

  // Retry-Button der Offline-Seite -> Live-URL erneut laden
  ipcMain.on("fx-reload-live", () => reloadLive());

  buildMenu();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

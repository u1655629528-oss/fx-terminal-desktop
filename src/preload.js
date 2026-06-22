// =============================================================
//  FX Terminal — Preload
// -------------------------------------------------------------
//  Minimale, sichere Bruecke. Stellt der Offline-Seite eine
//  Funktion bereit, um die Live-URL erneut zu laden.
//  contextIsolation = true, also kein direkter Node-Zugriff
//  im Renderer.
// =============================================================

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("fxApi", {
  reloadLive: () => ipcRenderer.send("fx-reload-live")
});

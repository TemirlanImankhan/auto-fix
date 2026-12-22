const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("autoFixDesktop", {
  isDesktop: true,
  saveSiteUrl: (siteUrl) => ipcRenderer.invoke("autofix:save-site-url", siteUrl),
});

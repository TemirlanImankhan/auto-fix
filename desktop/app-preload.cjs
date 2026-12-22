const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("autoFixDesktop", {
  listOfflineDiagnoses: () => ipcRenderer.invoke("autofix:offline-list"),
  saveOfflineDiagnosis: (report) => ipcRenderer.invoke("autofix:offline-save", report),
  removeOfflineDiagnoses: (ids) => ipcRenderer.invoke("autofix:offline-remove", ids),
});

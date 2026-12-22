const { app, BrowserWindow, dialog, ipcMain, Menu, protocol } = require("electron");
const { readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");

const OFFLINE_SCHEME = "autofix-offline";
protocol.registerSchemesAsPrivileged([
  {
    scheme: OFFLINE_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      codeCache: true,
    },
  },
]);

const settingsPath = () => path.join(app.getPath("userData"), "settings.json");
const offlineReportsPath = () => path.join(app.getPath("userData"), "offline-diagnoses.enc");
let mainWindow;

function normalizeSiteUrl(raw) {
  if (typeof raw !== "string") {
    throw new Error("Укажите адрес веб-версии AutoFix.");
  }
  let url;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Введите полный адрес сайта, например https://autofix.example.com");
  }
  const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if ((url.protocol !== "https:" && !localHttp) || url.username || url.password) {
    throw new Error("Используйте HTTPS-адрес AutoFix. HTTP разрешён только для localhost.");
  }
  return url.toString().replace(/\/+$/, "");
}

async function readSiteUrl() {
  try {
    const stored = JSON.parse(await readFile(settingsPath(), "utf8"));
    return normalizeSiteUrl(stored.siteUrl);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function readOfflineReports() {
  try {
    const encrypted = Buffer.from(await readFile(offlineReportsPath()));
    if (!app.safeStorage?.isEncryptionAvailable()) return [];
    const decrypted = app.safeStorage.decryptString(encrypted);
    const reports = JSON.parse(decrypted);
    return Array.isArray(reports) ? reports : [];
  } catch {
    return [];
  }
}

async function writeOfflineReports(reports) {
  if (!app.safeStorage?.isEncryptionAvailable()) {
    throw new Error("Безопасное локальное хранилище Windows недоступно.");
  }
  await writeFile(offlineReportsPath(), app.safeStorage.encryptString(JSON.stringify(reports)), "utf8");
}

function installOfflineSerialPermissions(window) {
  const ses = window.webContents.session;
  ses.setPermissionCheckHandler((contents, permission) =>
    permission === "serial" && contents === window.webContents,
  );
  ses.setPermissionRequestHandler((contents, permission, callback) =>
    callback(permission === "serial" && contents === window.webContents),
  );
  ses.setDevicePermissionHandler((details) => details.deviceType === "serial");
}

function createOfflineWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 860,
    minHeight: 640,
    title: "AutoFix — офлайн",
    backgroundColor: "#0b1110",
    webPreferences: {
      preload: path.join(__dirname, "app-preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  installOfflineSerialPermissions(mainWindow);
  void mainWindow.loadURL(`${OFFLINE_SCHEME}://app/index.html`);
}

function offlineRoot() {
  const packed = path.join(process.resourcesPath, "offline");
  const unpacked = path.join(__dirname, "build", "offline");
  return require("node:fs").existsSync(packed) ? packed : unpacked;
}

async function serveOfflineRequest(request) {
  const url = new URL(request.url);
  if (url.hostname !== "app") return new Response("Not found", { status: 404 });

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (!pathname || pathname === "/") pathname = "/index.html";

  const root = offlineRoot();
  const filePath = path.resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const body = await readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();
    const contentType =
      extension === ".html" ? "text/html; charset=utf-8" :
      extension === ".js" ? "text/javascript; charset=utf-8" :
      extension === ".css" ? "text/css; charset=utf-8" :
      extension === ".json" ? "application/json; charset=utf-8" :
      extension === ".svg" ? "image/svg+xml" :
      "application/octet-stream";
    return new Response(body, { status: 200, headers: { "content-type": contentType } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

function createSetupWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
  const setupWindow = new BrowserWindow({
    width: 580,
    height: 520,
    minWidth: 420,
    minHeight: 420,
    title: "Настройка AutoFix",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow = setupWindow;
  setupWindow.on("closed", () => {
    if (mainWindow === setupWindow) mainWindow = null;
  });
  void setupWindow.loadFile(path.join(__dirname, "setup.html"));
}

function installSerialPermissions(window, siteUrl) {
  const trustedOrigin = new URL(siteUrl).origin;
  const ses = window.webContents.session;

  ses.setPermissionCheckHandler((contents, permission, requestingOrigin) =>
    permission === "serial" && contents === window.webContents && requestingOrigin === trustedOrigin,
  );
  ses.setPermissionRequestHandler((contents, permission, callback) => {
    callback(permission === "serial" && contents === window.webContents && new URL(contents.getURL()).origin === trustedOrigin);
  });
  ses.setDevicePermissionHandler((details) =>
    details.deviceType === "serial" && details.origin === trustedOrigin,
  );
  const onSelectSerialPort = (event, contents, devices, callback) => {
    if (contents !== window.webContents) {
      callback("");
      return;
    }
    event.preventDefault();
    if (devices.length === 0) {
      callback("");
      return;
    }
    const labels = devices.map((device, index) => {
      const ids = device.vendorId && device.productId ? ` · USB ${device.vendorId}:${device.productId}` : "";
      return `${device.portName || "Последовательный порт"}${ids} (#${index + 1})`;
    });
    void dialog.showMessageBox(window, {
      type: "question",
      title: "Выберите адаптер ELM327",
      message: "Выберите USB-порт автомобильного адаптера.",
      buttons: [...labels, "Отмена"],
      cancelId: labels.length,
      defaultId: 0,
    }).then(({ response }) => {
      callback(devices[response]?.portId ?? "");
    }, (error) => {
      console.error("Не удалось показать список USB-портов:", error);
      callback("");
    });
  };
  ses.on("select-serial-port", onSelectSerialPort);
  window.on("closed", () => {
    ses.removeListener("select-serial-port", onSelectSerialPort);
    if (mainWindow === window) mainWindow = null;
  });
}

function createAppWindow(siteUrl) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 860,
    minHeight: 640,
    title: "AutoFix",
    backgroundColor: "#0b1110",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  installSerialPermissions(mainWindow, siteUrl);
  void mainWindow.loadURL(siteUrl);
  mainWindow.webContents.on("did-fail-load", (_event, errorCode) => {
    if (errorCode === -3) return;
    createOfflineWindow();
  });
}

ipcMain.handle("autofix:offline-list", async () => readOfflineReports());

ipcMain.handle("autofix:offline-save", async (_event, report) => {
  if (!report || typeof report.id !== "string" || typeof report.createdAt !== "string" || !report.input) {
    throw new Error("Некорректный офлайн-отчёт.");
  }
  const reports = await readOfflineReports();
  const next = [report, ...reports.filter((item) => item.id !== report.id)].slice(0, 500);
  await writeOfflineReports(next);
  return true;
});

ipcMain.handle("autofix:offline-remove", async (_event, ids) => {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    throw new Error("Некорректный список отчётов.");
  }
  const reports = await readOfflineReports();
  await writeOfflineReports(reports.filter((item) => !ids.includes(item.id)));
  return true;
});

ipcMain.handle("autofix:save-site-url", async (event, raw) => {
  if (!event.senderFrame.url.startsWith("file://")) {
    throw new Error("Адрес можно изменить только в окне настройки AutoFix.");
  }
  if (typeof raw !== "string") throw new Error("Укажите адрес веб-версии AutoFix.");
  const siteUrl = normalizeSiteUrl(raw);
  await writeFile(settingsPath(), JSON.stringify({ siteUrl }, null, 2), "utf8");
  createAppWindow(siteUrl);
  return true;
});

app.whenReady().then(async () => {
  protocol.handle(OFFLINE_SCHEME, serveOfflineRequest);
  if (process.argv.includes("--offline-test")) {
    createOfflineWindow();
    return;
  }
  const siteUrl = await readSiteUrl();
  const template = [{
    label: "AutoFix",
    submenu: [
      { label: "Изменить адрес веб-версии", click: createSetupWindow },
      { label: "Открыть офлайн-режим", click: createOfflineWindow },
      { type: "separator" },
      { role: "quit", label: "Выйти" },
    ],
  }];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  if (siteUrl) createAppWindow(siteUrl);
  else createSetupWindow();
}).catch((error) => {
  dialog.showErrorBox("Не удалось запустить AutoFix", error instanceof Error ? error.message : String(error));
  app.quit();
});

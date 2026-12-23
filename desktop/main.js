const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const { spawn } = require('node:child_process');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

let widgetsWin = null;
let islandWin = null;
let tray = null;
let helper = null;
let cpuTimer = null;
let lastCpuSample = os.cpus();

const state = {
  islandEnabled: true,
  islandStyle: 'island', // 'island' | 'notch'
  autoHideFullscreen: true,
  externalFullscreen: false,
  islandExpanded: false,
  pinnedBehind: true,
  appBarRect: null,
};

const MEDIA_VK = {
  prev: 0xb1,
  play: 0xb3,
  next: 0xb0,
  mute: 0xad,
};

function getHelperPath() {
  const packaged = path.join(process.resourcesPath || '', 'win-shell-helper.ps1');
  if (fs.existsSync(packaged)) return packaged;
  return path.join(__dirname, 'win-shell-helper.ps1');
}

function getTrayIcon() {
  const candidates = [
    path.join(process.resourcesPath || '', 'pwa-192x192.png'),
    path.join(__dirname, 'dist', 'pwa-192x192.png'),
    path.join(__dirname, '..', 'public', 'pwa-192x192.png'),
  ];
  for (const iconPath of candidates) {
    if (iconPath && fs.existsSync(iconPath)) {
      return nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
    }
  }
  return nativeImage.createEmpty();
}

function getDistIndexPath() {
  const packaged = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(packaged)) return packaged;
  return path.join(__dirname, '..', 'dist', 'index.html');
}

function getNativeHwndString(win) {
  if (!win || win.isDestroyed()) return null;
  const buf = win.getNativeWindowHandle();
  if (buf.length >= 8) return buf.readBigUInt64LE(0).toString();
  return buf.readUInt32LE(0).toString();
}

function sendHelper(cmdLine) {
  if (!helper || !helper.stdin || helper.killed) return;
  try {
    helper.stdin.write(cmdLine + '\n');
  } catch {
    // Ignore pipe close errors during shutdown
  }
}

function computeCpuPercent() {
  const current = os.cpus();
  let idleDiff = 0;
  let totalDiff = 0;
  for (let i = 0; i < current.length; i += 1) {
    const prev = lastCpuSample[i]?.times || current[i].times;
    const now = current[i].times;
    const prevTotal = prev.user + prev.nice + prev.sys + prev.idle + prev.irq;
    const nowTotal = now.user + now.nice + now.sys + now.idle + now.irq;
    idleDiff += now.idle - prev.idle;
    totalDiff += nowTotal - prevTotal;
  }
  lastCpuSample = current;
  if (totalDiff <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((1 - idleDiff / totalDiff) * 100)));
}

function getIslandHeightPx() {
  return state.islandStyle === 'notch' ? 46 : 54;
}

function pushIslandState(extra = {}) {
  if (!islandWin || islandWin.isDestroyed()) return;
  islandWin.webContents.send('island:state', {
    style: state.islandStyle,
    expanded: state.islandExpanded,
    ...extra,
  });
}

function layoutIslandWindow() {
  if (!islandWin || islandWin.isDestroyed()) return;
  const primary = screen.getPrimaryDisplay();
  const barH = getIslandHeightPx();
  const width = state.islandExpanded ? 360 : 292;
  const height = state.islandExpanded ? 156 : barH;
  const x = Math.round(primary.workArea.x + (primary.workArea.width - width) / 2);
  const y = primary.bounds.y;
  islandWin.setBounds({ x, y, width, height });
}

function layoutWidgetsWindow() {
  if (!widgetsWin || widgetsWin.isDestroyed()) return;
  const area = screen.getPrimaryDisplay().workArea;
  widgetsWin.setBounds({
    x: area.x,
    y: area.y,
    width: area.width,
    height: area.height,
  });
}

function syncAppBarAndVisibility() {
  const shouldShow =
    state.islandEnabled && !(state.autoHideFullscreen && state.externalFullscreen);

  if (process.platform === 'win32') {
    if (shouldShow) {
      sendHelper(`appbar_set ${getIslandHeightPx()}`);
    } else {
      sendHelper('appbar_remove');
    }
  }

  if (islandWin && !islandWin.isDestroyed()) {
    if (shouldShow) {
      layoutIslandWindow();
      islandWin.showInactive();
    } else {
      state.islandExpanded = false;
      islandWin.hide();
    }
  }
  updateTrayMenu();
}

function startWinHelper() {
  if (process.platform !== 'win32') return;
  const helperPath = getHelperPath();
  if (!fs.existsSync(helperPath)) return;

  helper = spawn(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', helperPath, String(process.pid)],
    { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true },
  );

  let buf = '';
  helper.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const lines = buf.split(/\r?\n/);
    buf = lines.pop() || '';
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const evt = JSON.parse(line);
        if (evt.event === 'fullscreen') {
          state.externalFullscreen = Boolean(evt.active);
          syncAppBarAndVisibility();
        } else if (evt.event === 'appbar') {
          state.appBarRect = evt;
          layoutWidgetsWindow();
          layoutIslandWindow();
        }
      } catch {
        // Ignore non-JSON noise
      }
    }
  });

  helper.on('exit', () => {
    helper = null;
  });
}

function pinWidgetsBehind() {
  state.pinnedBehind = true;
  if (!widgetsWin || widgetsWin.isDestroyed()) return;
  layoutWidgetsWindow();
  const hwnd = getNativeHwndString(widgetsWin);
  if (hwnd && process.platform === 'win32') {
    sendHelper(`pin_bottom ${hwnd}`);
  } else {
    widgetsWin.blur();
  }
  updateTrayMenu();
}

function bringWidgetsFront() {
  state.pinnedBehind = false;
  if (!widgetsWin || widgetsWin.isDestroyed()) return;
  layoutWidgetsWindow();
  widgetsWin.show();
  const hwnd = getNativeHwndString(widgetsWin);
  if (hwnd && process.platform === 'win32') {
    sendHelper(`pin_front ${hwnd}`);
  } else {
    widgetsWin.focus();
  }
  updateTrayMenu();
}

function createWidgetsWindow() {
  const area = screen.getPrimaryDisplay().workArea;
  widgetsWin = new BrowserWindow({
    x: area.x,
    y: area.y,
    width: area.width,
    height: area.height,
    frame: false,
    show: false,
    skipTaskbar: false,
    backgroundColor: '#141416',
    title: 'PixelPUG — Desktop Widgets',
    icon: getTrayIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.PIXELPUG_DEV_URL;
  if (devUrl) {
    widgetsWin.loadURL(devUrl);
  } else {
    widgetsWin.loadFile(getDistIndexPath());
  }

  widgetsWin.once('ready-to-show', () => {
    widgetsWin.showInactive();
    setTimeout(() => {
      if (state.pinnedBehind) pinWidgetsBehind();
    }, 300);
  });

  widgetsWin.on('closed', () => {
    widgetsWin = null;
  });
}

function createIslandWindow() {
  const barH = getIslandHeightPx();
  const primary = screen.getPrimaryDisplay();
  islandWin = new BrowserWindow({
    x: Math.round(primary.workArea.x + (primary.workArea.width - 292) / 2),
    y: primary.bounds.y,
    width: 292,
    height: barH,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    focusable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  islandWin.setAlwaysOnTop(true, 'screen-saver');
  islandWin.loadFile(path.join(__dirname, 'island.html'));

  islandWin.once('ready-to-show', () => {
    pushIslandState({ cpu: computeCpuPercent() });
    syncAppBarAndVisibility();
  });

  islandWin.on('closed', () => {
    islandWin = null;
  });
}

function updateTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    { label: 'Показать виджеты поверх окон', click: () => bringWidgetsFront() },
    { label: 'Закрепить виджеты на столе (позади окон)', click: () => pinWidgetsBehind() },
    { type: 'separator' },
    {
      label: state.islandEnabled ? 'Выключить островок' : 'Включить островок',
      click: () => {
        state.islandEnabled = !state.islandEnabled;
        syncAppBarAndVisibility();
      },
    },
    {
      label: `Стиль: ${state.islandStyle === 'notch' ? 'Вырез (Notch)' : 'Островок (Pill)'}`,
      click: () => {
        state.islandStyle = state.islandStyle === 'island' ? 'notch' : 'island';
        pushIslandState();
        syncAppBarAndVisibility();
      },
    },
    {
      label: 'Скрывать в F11 (полный экран)',
      type: 'checkbox',
      checked: state.autoHideFullscreen,
      click: (item) => {
        state.autoHideFullscreen = item.checked;
        syncAppBarAndVisibility();
      },
    },
    { type: 'separator' },
    {
      label: 'Выход (вернуть экран)',
      click: () => app.quit(),
    },
  ]);
  tray.setContextMenu(menu);
}

ipcMain.handle('island:set-expanded', (_evt, expanded) => {
  state.islandExpanded = Boolean(expanded);
  layoutIslandWindow();
  pushIslandState();
});

ipcMain.handle('island:toggle-style', () => {
  state.islandStyle = state.islandStyle === 'island' ? 'notch' : 'island';
  pushIslandState();
  syncAppBarAndVisibility();
});

ipcMain.handle('media:key', (_evt, action) => {
  const vk = MEDIA_VK[action];
  if (vk && process.platform === 'win32') {
    sendHelper(`media_key ${vk}`);
  }
});

ipcMain.handle('widgets:bring-front', () => bringWidgetsFront());
ipcMain.handle('widgets:pin-back', () => pinWidgetsBehind());
ipcMain.handle('app:quit', () => app.quit());

app.whenReady().then(() => {
  startWinHelper();
  createWidgetsWindow();
  createIslandWindow();

  tray = new Tray(getTrayIcon());
  tray.setToolTip('PixelPUG — Островок и виджеты на мониторе');
  tray.on('double-click', () => bringWidgetsFront());
  updateTrayMenu();

  screen.on('display-metrics-changed', () => {
    layoutWidgetsWindow();
    layoutIslandWindow();
  });

  cpuTimer = setInterval(() => {
    pushIslandState({ cpu: computeCpuPercent() });
  }, 1500);
});

app.on('before-quit', () => {
  if (cpuTimer) clearInterval(cpuTimer);
  if (process.platform === 'win32') {
    sendHelper('appbar_remove');
    sendHelper('quit');
  }
});

app.on('second-instance', () => {
  bringWidgetsFront();
});

app.on('window-all-closed', () => {
  app.quit();
});

'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { execFile } = require('child_process');

// Standard Windows power plan GUIDs (strict allowlist)
const POWER_PLAN_GUIDS = {
  Equilibrado: '381b4222-f694-41f0-9685-ff5bb260df2e',
  'Alto rendimiento': '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c',
  'Ahorro de energía': 'a1841308-3541-4fab-bc81-f71556f20b4a',
};

// Safe Windows temp/cache directories only — never touches personal files
function getCategoryTargets() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  const winDir = process.env.WINDIR || 'C:\\Windows';

  return {
    'win-temp': [path.join(winDir, 'Temp')],
    cache: [os.tmpdir(), path.join(localAppData, 'Temp')],
    'app-temp': [
      path.join(localAppData, 'CrashDumps'),
      path.join(localAppData, 'D3DSCache'),
      path.join(appData, 'Code', 'Cache'),
    ],
    browser: [
      path.join(localAppData, 'Microsoft', 'Edge', 'User Data', 'Default', 'Cache', 'Cache_Data'),
      path.join(localAppData, 'Google', 'Chrome', 'User Data', 'Default', 'Cache', 'Cache_Data'),
      path.join(localAppData, 'BraveSoftware', 'Brave-Browser', 'User Data', 'Default', 'Cache', 'Cache_Data'),
    ],
  };
}

let prevCpuTimes = getCpuTotals();

function getCpuTotals() {
  const cpus = os.cpus() || [];
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total +=
      cpu.times.user +
      cpu.times.nice +
      cpu.times.sys +
      cpu.times.idle +
      cpu.times.irq;
  }
  return { idle, total };
}

function measureCpuPct() {
  const current = getCpuTotals();
  const idleDiff = current.idle - prevCpuTimes.idle;
  const totalDiff = current.total - prevCpuTimes.total;
  prevCpuTimes = current;
  if (totalDiff <= 0) return 0;
  const pct = Math.round((1 - idleDiff / totalDiff) * 100);
  return Math.max(0, Math.min(100, pct));
}

function getDiskInfo() {
  try {
    if (typeof fs.statfsSync === 'function') {
      const root = process.platform === 'win32' ? 'C:\\' : '/';
      const stat = fs.statfsSync(root);
      const totalBytes = Number(stat.blocks) * Number(stat.bsize);
      const freeBytes = Number(stat.bavail) * Number(stat.bsize);
      const usedBytes = Math.max(0, totalBytes - freeBytes);
      if (totalBytes > 0) {
        return {
          diskPct: Math.round((usedBytes / totalBytes) * 100),
          diskFreeGb: Number((freeBytes / 1024 ** 3).toFixed(1)),
          diskTotalGb: Number((totalBytes / 1024 ** 3).toFixed(1)),
        };
      }
    }
  } catch {
    // Fallback below
  }
  return { diskPct: 0, diskFreeGb: 0, diskTotalGb: 0 };
}

function countProcesses() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve(0);
      return;
    }
    execFile('tasklist', ['/FO', 'CSV', '/NH'], { timeout: 3000, maxBuffer: 4 * 1024 * 1024 }, (err, stdout) => {
      if (err || !stdout) {
        resolve(0);
        return;
      }
      const lines = stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith('"'));
      resolve(lines.length);
    });
  });
}

function getFolderSize(dirPath, maxEntries = 20000) {
  let bytes = 0;
  let files = 0;
  let visited = 0;

  function walk(current) {
    if (visited >= maxEntries) return;
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (visited >= maxEntries) return;
      visited += 1;
      const full = path.join(current, entry.name);
      try {
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile()) {
          const st = fs.statSync(full);
          bytes += st.size;
          files += 1;
        }
      } catch {
        // Skip locked/protected files safely
      }
    }
  }

  walk(dirPath);
  return { bytes, files };
}

function cleanFolder(dirPath) {
  let freedBytes = 0;
  let removedFiles = 0;

  function walkAndDelete(current, isRoot) {
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      try {
        if (entry.isDirectory()) {
          walkAndDelete(full, false);
        } else if (entry.isFile()) {
          const st = fs.statSync(full);
          fs.unlinkSync(full);
          freedBytes += st.size;
          removedFiles += 1;
        }
      } catch {
        // Skip locked/in-use files safely
      }
    }
    if (!isRoot) {
      try {
        fs.rmdirSync(current);
      } catch {
        // Directory not empty or locked
      }
    }
  }

  walkAndDelete(dirPath, true);
  return { freedBytes, removedFiles };
}

function getRecycleBinSizeBytes() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve(0);
      return;
    }
    const psCmd =
      '(New-Object -ComObject Shell.Application).NameSpace(0x0a).Items() | Measure-Object -Property Size -Sum | Select-Object -ExpandProperty Sum';
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psCmd], { timeout: 5000 }, (err, stdout) => {
      if (err || !stdout) {
        resolve(0);
        return;
      }
      const val = Number(stdout.trim());
      resolve(Number.isFinite(val) && val > 0 ? val : 0);
    });
  });
}

function clearRecycleBin() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve(false);
      return;
    }
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', 'Clear-RecycleBin -Force -ErrorAction SilentlyContinue'],
      { timeout: 10000 },
      (err) => resolve(!err),
    );
  });
}

function getUniqueExistingDirs(dirs) {
  const seen = new Set();
  const result = [];
  for (const dir of dirs) {
    const normalized = path.resolve(dir).toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    if (fs.existsSync(dir)) result.push(dir);
  }
  return result;
}

let mainWindow = null;

function sendWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('kev:window-state', {
    isMaximized: mainWindow.isMaximized(),
    isFullScreen: mainWindow.isFullScreen(),
  });
}

function createWindow() {
  const iconPath = path.join(__dirname, 'icon.ico');
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    center: true,
    frame: false,
    resizable: true,
    maximizable: true,
    minimizable: true,
    fullscreenable: true,
    backgroundColor: '#050914',
    title: 'KEV OPTIMIZER',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  mainWindow.on('maximize', sendWindowState);
  mainWindow.on('unmaximize', sendWindowState);
  mainWindow.on('enter-full-screen', sendWindowState);
  mainWindow.on('leave-full-screen', sendWindowState);
  mainWindow.webContents.on('did-finish-load', sendWindowState);

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      if (mainWindow) {
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.kevoptimizer.app');
  }
  ipcMain.handle('kev:get-telemetry', async () => {
    const cpus = os.cpus() || [];
    const firstCpu = cpus[0];
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = Math.max(0, totalMem - freeMem);
    const ramPct = totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0;
    const cpuPct = measureCpuPct();
    const processCount = await countProcesses();
    const disk = getDiskInfo();

    return {
      cpuPct,
      cpuCores: cpus.length,
      cpuSpeedGhz: firstCpu && firstCpu.speed ? Number((firstCpu.speed / 1000).toFixed(2)) : 0,
      cpuModel: firstCpu ? firstCpu.model.trim() : 'Procesador',
      ramPct,
      ramUsedGb: Number((usedMem / 1024 ** 3).toFixed(1)),
      ramTotalGb: Number((totalMem / 1024 ** 3).toFixed(1)),
      diskPct: disk.diskPct,
      diskFreeGb: disk.diskFreeGb,
      diskTotalGb: disk.diskTotalGb,
      processCount,
      uptimeHours: Number((os.uptime() / 3600).toFixed(1)),
    };
  });

  ipcMain.handle('kev:scan-junk', async () => {
    const targets = getCategoryTargets();
    const results = {};

    for (const [catId, dirs] of Object.entries(targets)) {
      const existing = getUniqueExistingDirs(dirs);
      let totalBytes = 0;
      let totalFiles = 0;
      for (const d of existing) {
        const { bytes, files } = getFolderSize(d);
        totalBytes += bytes;
        totalFiles += files;
      }
      results[catId] = {
        sizeMb: Number((totalBytes / (1024 * 1024)).toFixed(1)),
        files: totalFiles,
        paths: existing,
      };
    }

    const recycleBytes = await getRecycleBinSizeBytes();
    results.recycle = {
      sizeMb: Number((recycleBytes / (1024 * 1024)).toFixed(1)),
      files: recycleBytes > 0 ? 1 : 0,
      paths: ['Papelera de reciclaje de Windows'],
    };

    return results;
  });

  ipcMain.handle('kev:clean-junk', async (_event, categoryIds) => {
    if (!Array.isArray(categoryIds)) {
      return { freedMb: 0, removedFiles: 0 };
    }
    const targets = getCategoryTargets();
    let totalFreedBytes = 0;
    let totalRemovedFiles = 0;

    for (const catId of categoryIds) {
      if (catId === 'recycle') {
        const before = await getRecycleBinSizeBytes();
        const ok = await clearRecycleBin();
        if (ok && before > 0) {
          totalFreedBytes += before;
          totalRemovedFiles += 1;
        }
        continue;
      }
      const dirs = targets[catId];
      if (!dirs) continue;
      for (const d of getUniqueExistingDirs(dirs)) {
        const { freedBytes, removedFiles } = cleanFolder(d);
        totalFreedBytes += freedBytes;
        totalRemovedFiles += removedFiles;
      }
    }

    return {
      freedMb: Number((totalFreedBytes / (1024 * 1024)).toFixed(1)),
      removedFiles: totalRemovedFiles,
    };
  });

  ipcMain.handle('kev:set-power-mode', async (_event, mode) => {
    const guid = POWER_PLAN_GUIDS[mode];
    if (!guid) {
      return { ok: false, error: 'Modo no permitido.' };
    }
    if (process.platform !== 'win32') {
      return { ok: true, simulated: true };
    }
    return new Promise((resolve) => {
      execFile('powercfg', ['/setactive', guid], { timeout: 5000 }, (err) => {
        if (err) {
          resolve({
            ok: false,
            error: 'Windows bloqueó el cambio. Ejecuta como Administrador.',
          });
        } else {
          resolve({ ok: true });
        }
      });
    });
  });

  ipcMain.handle('kev:get-window-state', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { isMaximized: false, isFullScreen: false };
    }
    return {
      isMaximized: mainWindow.isMaximized(),
      isFullScreen: mainWindow.isFullScreen(),
    };
  });

  ipcMain.on('kev:window-minimize', () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.on('kev:window-maximize', () => {
    if (!mainWindow) return;
    if (mainWindow.isFullScreen()) {
      mainWindow.setFullScreen(false);
    } else if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.on('kev:window-fullscreen', () => {
    if (!mainWindow) return;
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });

  ipcMain.on('kev:window-close', () => {
    if (mainWindow) mainWindow.close();
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

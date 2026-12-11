const { app, BrowserWindow, ipcMain, globalShortcut, shell, Menu, nativeTheme } = require('electron');
const path = require('path'), fs = require('fs/promises'), os = require('os');

const abs = p => (p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : path.resolve(os.homedir(), p));
const wrap = fn => async (_e, ...a) => { try { return { ok: await fn(...a) }; } catch (err) { return { err: (err.code ? err.code + ': ' : '') + err.message }; } };
let win;

// The simulator gets the graphics card and the CPU first:
// this small window is drawn by the CPU, and its processes run below normal priority.
app.disableHardwareAcceleration();
// Chromium services this app never uses: media keys, media session, spare renderer, spell checker.
app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling,MediaSessionService,SpareRendererForSitePerProcess,SpellCheck');
app.commandLine.appendSwitch('renderer-process-limit', '1');
const lowPriority = () => {
  const lvl = os.constants.priority.PRIORITY_BELOW_NORMAL;
  for (const m of app.getAppMetrics()) { try { os.setPriority(m.pid, lvl); } catch (e) {} }
};

ipcMain.handle('fs', wrap(async (op, p, a, b) => {
  const f = abs(p);
  switch (op) {
    case 'readdir': return (await fs.readdir(f, { withFileTypes: true })).map(d => ({ name: d.name, isFile: d.isFile(), isDirectory: d.isDirectory(), isSymbolicLink: d.isSymbolicLink() }));
    case 'readFile': return await fs.readFile(f, a);
    case 'writeFile': return void await fs.writeFile(f, a, b);
    case 'mkdir': return void await fs.mkdir(f, a);
    case 'exists': return await fs.access(f).then(() => true, () => false);
  }
  throw new Error('EINVAL: ' + op);
}));
ipcMain.handle('openPath', wrap(async p => { const r = await shell.openPath(abs(p)); if (r) throw new Error(r); }));
ipcMain.handle('shortcut', wrap(async acc => globalShortcut.register(acc, () => win && win.webContents.send('shortcut', acc))));

function create() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1240, height: 800, minWidth: 420, minHeight: 560, backgroundColor: nativeTheme.shouldUseDarkColors ? '#000000' : '#ffffff', show: false,
    title: 'Annonces Cabine', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, backgroundThrottling: true, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.on('did-finish-load', lowPriority);
  app.on('child-process-gone', lowPriority);
  setTimeout(lowPriority, 3000);
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(create);
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', () => app.quit());
}

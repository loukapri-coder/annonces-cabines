const { contextBridge, ipcRenderer } = require('electron');
const call = async (ch, ...a) => { const r = await ipcRenderer.invoke(ch, ...a); if (r.err) throw new Error(r.err); return r.ok; };
const cbs = {};
ipcRenderer.on('shortcut', (_e, acc) => cbs[acc] && cbs[acc]());
contextBridge.exposeInMainWorld('cabinDesk', {
  fs: {
    readdir: p => call('fs', 'readdir', p),
    readFile: (p, enc) => call('fs', 'readFile', p, enc),
    writeFile: (p, d, enc) => call('fs', 'writeFile', p, d, enc),
    mkdir: (p, o) => call('fs', 'mkdir', p, o),
    exists: p => call('fs', 'exists', p)
  },
  shell: { openPath: p => call('openPath', p) },
  globalShortcut: { register: async (acc, cb) => { cbs[acc] = cb; return call('shortcut', acc); } },
  app: { dock: { setIcon: async () => ({}) } },
  window: { setOptions: async () => ({}) }
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pixelpugDesktop', {
  isElectron: true,
  setIslandExpanded: (expanded) => ipcRenderer.invoke('island:set-expanded', Boolean(expanded)),
  toggleStyle: () => ipcRenderer.invoke('island:toggle-style'),
  sendMediaKey: (action) => ipcRenderer.invoke('media:key', String(action)),
  bringWidgetsFront: () => ipcRenderer.invoke('widgets:bring-front'),
  pinWidgetsBack: () => ipcRenderer.invoke('widgets:pin-back'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  onIslandState: (cb) => {
    const listener = (_evt, payload) => cb(payload);
    ipcRenderer.on('island:state', listener);
    return () => ipcRenderer.removeListener('island:state', listener);
  },
});

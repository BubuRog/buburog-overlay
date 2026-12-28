const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startOAuth: (lang) => ipcRenderer.invoke('start-oauth', lang),
  moveWindow: (dx, dy) => ipcRenderer.send('move-window', { dx, dy }),
  fetchTimerData: (opts) => ipcRenderer.invoke('fetch-timer-data', opts || {})
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startOAuth: () => ipcRenderer.invoke('start-oauth'),
  moveWindow: (dx, dy) => ipcRenderer.send('move-window', { dx, dy }),
  fetchTimerData: (opts) => ipcRenderer.invoke('fetch-timer-data', opts || {})
});

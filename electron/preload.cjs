'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kevNative', {
  isDesktop: true,
  getTelemetry: () => ipcRenderer.invoke('kev:get-telemetry'),
  scanJunk: () => ipcRenderer.invoke('kev:scan-junk'),
  cleanJunk: (categoryIds) => ipcRenderer.invoke('kev:clean-junk', categoryIds),
  setPowerMode: (mode) => ipcRenderer.invoke('kev:set-power-mode', mode),
  getWindowState: () => ipcRenderer.invoke('kev:get-window-state'),
  minimizeWindow: () => ipcRenderer.send('kev:window-minimize'),
  maximizeWindow: () => ipcRenderer.send('kev:window-maximize'),
  toggleFullscreen: () => ipcRenderer.send('kev:window-fullscreen'),
  closeWindow: () => ipcRenderer.send('kev:window-close'),
  onWindowStateChange: (callback) => {
    const handler = (_event, state) => callback(state);
    ipcRenderer.on('kev:window-state', handler);
    return () => ipcRenderer.removeListener('kev:window-state', handler);
  },
});

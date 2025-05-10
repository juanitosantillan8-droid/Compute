const { contextBridge, ipcRenderer } = require('electron');

// Exponer funciones seguras a la web a través del puente de contexto
contextBridge.exposeInMainWorld('electronAPI', {
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  platform: process.platform
});

// También podemos proporcionar información sobre si estamos en Electron
contextBridge.exposeInMainWorld('isElectron', true);
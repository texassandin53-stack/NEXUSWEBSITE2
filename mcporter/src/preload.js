const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('mp', {
  pickFiles:  ()    => ipcRenderer.invoke('pick-files'),
  readPaths:  p     => ipcRenderer.invoke('read-paths', p),
  saveOutput: f     => ipcRenderer.invoke('save-output', f),
  saveFile:   o     => ipcRenderer.invoke('save-file', o),
  claude:     o     => ipcRenderer.invoke('claude', o),
  onChunk:    cb    => ipcRenderer.on('chunk', (_, c) => cb(c)),
  offChunk:   ()    => ipcRenderer.removeAllListeners('chunk'),
  winMin:     ()    => ipcRenderer.send('win-min'),
  winMax:     ()    => ipcRenderer.send('win-max'),
  winClose:   ()    => ipcRenderer.send('win-close'),
  platform:   ()    => process.platform,
})

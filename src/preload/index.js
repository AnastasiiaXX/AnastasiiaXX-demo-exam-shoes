import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  authorize: (user) => ipcRenderer.invoke('authorizeUser', user),
  getItems: () => ipcRenderer.invoke('getItems'),
  foo: (data) => ipcRenderer.invoke('sendSignal', data)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}

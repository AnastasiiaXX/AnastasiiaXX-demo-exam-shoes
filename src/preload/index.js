import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  authorize: (user) => ipcRenderer.invoke('authorizeUser', user),
  getItems: () => ipcRenderer.invoke('getItems'),
  addItem: (item) => ipcRenderer.invoke('addItem', item),
  deleteItem: (id, article) => ipcRenderer.invoke('deleteItem', id, article),
  updateItem: (item) => ipcRenderer.invoke('updateItem', item),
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

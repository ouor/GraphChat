import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  getDefaultCanvas: () => ipcRenderer.invoke('get-default-canvas'),
  getCanvases: () => ipcRenderer.invoke('get-canvases'),
  createCanvas: (name: string) => ipcRenderer.invoke('create-canvas', name),
  deleteCanvas: (id: string) => ipcRenderer.invoke('delete-canvas', id),
  
  getSetting: (key: string) => ipcRenderer.invoke('get-setting', key),
  saveSetting: (key: string, value: string) => ipcRenderer.invoke('save-setting', { key, value }),

  getNodes: (canvasId: string) => ipcRenderer.invoke('get-nodes', canvasId),
  createNode: (node: any) => ipcRenderer.invoke('create-node', node),
  deleteNode: (id: string) => ipcRenderer.invoke('delete-node', id),
  updateNodePosition: (id: string, x: number, y: number) => ipcRenderer.invoke('update-node-position', { id, x, y }),
  
  // LLM
  streamChat: (messages: any[], model?: string) => ipcRenderer.invoke('chat-stream', { messages, model }),
  onStreamChunk: (callback: (chunk: string) => void) => ipcRenderer.on('stream-chunk', (_, chunk) => callback(chunk)),
  generateSummary: (text: string) => ipcRenderer.invoke('generate-summary', text)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

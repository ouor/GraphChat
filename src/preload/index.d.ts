import { ElectronAPI } from '@electron-toolkit/preload'
import { NodeData, CanvasData } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      getDefaultCanvas: () => Promise<CanvasData>
      getCanvases: () => Promise<CanvasData[]>
      createCanvas: (name: string) => Promise<CanvasData>
      deleteCanvas: (id: string) => Promise<void>
      
      getSetting: (key: string) => Promise<string | null>
      saveSetting: (key: string, value: string) => Promise<void>

      getNodes: (canvasId: string) => Promise<NodeData[]>
      createNode: (node: NodeData) => Promise<NodeData>
      deleteNode: (id: string) => Promise<void>
      updateNodePosition: (id: string, x: number, y: number) => Promise<void>
      
      streamChat: (messages: {role: string, content: string}[], model?: string) => Promise<string>
      onStreamChunk: (callback: (chunk: string) => void) => void
      generateSummary: (text: string) => Promise<string>
    }
  }
}

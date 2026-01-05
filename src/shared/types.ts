export interface NodeData {
  id: string
  canvasId: string
  parentId: string | null
  
  // 'root' or 'chat' (Turn-based node)
  type: 'root' | 'chat'
  
  question?: string   // User Input (Optional for root)
  content: string     // AI Response (or Root message)
  summary: string
  
  position: { x: number; y: number }
  
  modelProvider?: string
  modelName?: string
  createdAt?: string
}

export interface CanvasData {
  id: string
  name: string
  viewport: { x: number; y: number; zoom: number }
}

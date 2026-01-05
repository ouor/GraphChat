import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { nanoid } from 'nanoid'
// Import shared types
import type { NodeData, CanvasData } from '../../../shared/types'

// Extended type for frontend use (Vue Flow needs 'label')
export interface GraphNode extends NodeData {
  label: string
}

export interface EdgeData {
  id: string
  source: string
  target: string
  animated?: boolean
}

export const useGraphStore = defineStore('graph', () => {
  // State
  const canvases = ref<CanvasData[]>([])
  const nodes = ref<GraphNode[]>([])
  const edges = ref<EdgeData[]>([])
  const canvasId = ref<string | null>(null)
  const selectedNodeId = ref<string | null>(null)
  let isListenerSetup = false

  // Getters
  const selectedNode = computed(() => {
    return nodes.value.find((n) => n.id === selectedNodeId.value) || null
  })

  // Returns the chat history path: [Root -> ... -> SelectedNode]
  const chatPath = computed(() => {
    if (!selectedNodeId.value) return []
    
    const path: GraphNode[] = []
    let currentId: string | null = selectedNodeId.value
    
    while (currentId) {
      const node = nodes.value.find((n) => n.id === currentId)
      if (node) {
        path.unshift(node) // Add to beginning
        currentId = node.parentId
      } else {
        break
      }
    }
    return path
  })

  // Actions
  
  // Initialize
  async function init() {
    console.log('Initializing GraphStore...')
    
    // Setup Stream Listener (Once)
    if (!isListenerSetup) {
      try {
        window.api.onStreamChunk((chunk) => {
          if (selectedNodeId.value) {
            const node = nodes.value.find(n => n.id === selectedNodeId.value)
            if (node && node.type === 'chat') {
              node.content += chunk
              node.label = node.summary || node.content.slice(0, 20) + '...'
            }
          }
        })
        isListenerSetup = true
      } catch (e) {
        console.warn('Stream listener setup failed', e)
      }
    }

    try {
      await loadCanvases()
      
      if (canvases.value.length === 0) {
        // Create default if none
        await createNewCanvas('My First Project')
      } else {
        // Load first available
        await switchCanvas(canvases.value[0].id)
      }
    } catch (error) {
      console.error('Failed to init store:', error)
    }
  }

  async function loadCanvases() {
    canvases.value = await window.api.getCanvases()
  }

  async function createNewCanvas(name: string) {
    const newCanvas = await window.api.createCanvas(name)
    await loadCanvases()
    await switchCanvas(newCanvas.id)
  }

  async function deleteCanvas(id: string) {
    await window.api.deleteCanvas(id)
    await loadCanvases()
    
    // If we deleted the current canvas, switch to another one
    if (canvasId.value === id) {
      if (canvases.value.length > 0) {
        await switchCanvas(canvases.value[0].id)
      } else {
        await createNewCanvas('New Project')
      }
    }
  }

  async function switchCanvas(id: string, force = false) {
    if (!force && canvasId.value === id && nodes.value.length > 0) return
    
    console.log('Switching to Canvas:', id)
    canvasId.value = id
    // Only reset selection if we are switching canvases (not just refreshing)
    if (!force) selectedNodeId.value = null
    
    nodes.value = []
    edges.value = []

    // Load Nodes
    const dbNodes = await window.api.getNodes(id)
    
    nodes.value = dbNodes.map(n => ({
      ...n,
      label: n.summary || n.question?.slice(0, 20) || n.content.slice(0, 20)
    }))

    rebuildEdges()
    
    if (nodes.value.length > 0) {
      // If refreshing, try to keep selection if it still exists
      if (selectedNodeId.value) {
          const exists = nodes.value.find(n => n.id === selectedNodeId.value)
          if (!exists) {
              selectedNodeId.value = nodes.value[nodes.value.length - 1].id
          }
      } else {
          // Select last created node
          selectedNodeId.value = nodes.value[nodes.value.length - 1].id
      }
    } else {
      await createRootNode()
    }
  }

  async function createRootNode() {
    if (!canvasId.value) return
    const rootId = nanoid()
    const rootNode: NodeData = {
      id: rootId,
      canvasId: canvasId.value,
      parentId: null,
      type: 'root',
      content: 'You are a helpful AI assistant.',
      summary: 'System',
      position: { x: 250, y: 50 },
      createdAt: new Date().toISOString()
    }
    
    nodes.value.push({ ...rootNode, label: 'System' })
    selectedNodeId.value = rootId
    await window.api.createNode(rootNode)
  }

  function rebuildEdges() {
    edges.value = []
    nodes.value.forEach(node => {
      if (node.parentId) {
        edges.value.push({
          id: `e-${node.parentId}-${node.id}`,
          source: node.parentId,
          target: node.id,
          animated: true
        })
      }
    })
  }

  function selectNode(id: string) {
    selectedNodeId.value = id
  }

  /**
   * Add a new Turn (Question + AI Answer Placeholder)
   */
  async function addNode(question: string) {
    if (!canvasId.value) return 
    
    const parentId = selectedNodeId.value
    const parentNode = nodes.value.find(n => n.id === parentId)
    
    // Layout Logic
    let position = { x: 0, y: 0 }
    if (parentNode) {
      position = {
        x: parentNode.position.x + (Math.random() * 60 - 30), 
        y: parentNode.position.y + 200 // More space for double bubble
      }
    }

    const newNodeId = nanoid()
    const newNodeData: NodeData = {
      id: newNodeId,
      canvasId: canvasId.value,
      parentId: parentId,
      type: 'chat',
      question: question,
      content: '', // Start empty, will stream
      summary: question.slice(0, 20),
      position,
      createdAt: new Date().toISOString()
    }

    // Optimistic Update
    const graphNode: GraphNode = { ...newNodeData, label: newNodeData.summary }
    nodes.value.push(graphNode)
    
    if (parentId) {
      edges.value.push({
        id: `e-${parentId}-${newNodeId}`,
        source: parentId,
        target: newNodeId,
        animated: true
      })
    }
    
    selectedNodeId.value = newNodeId

    // Start streaming immediately
    await generateAIResponse(newNodeData)
  }

  async function generateAIResponse(node: NodeData) {
    if (!canvasId.value || !selectedNodeId.value) return

    // 1. Build Context (History is path excluding current node)
    const contextMessages = chatPath.value
      .filter(n => n.id !== node.id) // Exclude current (it's the last one)
      .flatMap(n => {
         if (n.type === 'root') {
             return [{ role: 'system', content: n.content }]
         }
         return [
             { role: 'user', content: n.question || '' },
             { role: 'assistant', content: n.content }
         ]
      })
    
    // Add current question
    contextMessages.push({ role: 'user', content: node.question || '' })

    // 2. Stream
    try {
      const fullContent = await window.api.streamChat(contextMessages)
      
      // 3. Finalize
      const targetNode = nodes.value.find(n => n.id === node.id)
      if (targetNode) {
        const summary = await window.api.generateSummary(targetNode.question || fullContent)
        
        targetNode.content = fullContent
        targetNode.summary = summary
        targetNode.label = summary
        
        // Save to DB
        await window.api.createNode({
          ...node,
          content: fullContent,
          summary: summary
        })
      }
    } catch (error) {
      console.error('AI Generation Failed:', error)
    }
  }
  
  async function updateNodePosition(id: string, x: number, y: number) {
    const node = nodes.value.find(n => n.id === id)
    if (node) {
      node.position = { x, y }
      await window.api.updateNodePosition(id, x, y)
    }
  }
  async function addRootNode(content: string, position: { x: number, y: number }) {
    if (!canvasId.value) return
    const rootId = nanoid()
    const rootNode: NodeData = {
      id: rootId,
      canvasId: canvasId.value,
      parentId: null,
      type: 'root',
      content: content,
      summary: content.slice(0, 20),
      position: position,
      createdAt: new Date().toISOString()
    }
    
    nodes.value.push({ ...rootNode, label: 'System' })
    selectedNodeId.value = rootId
    
    // Deep copy for IPC
    const plainRootNode = JSON.parse(JSON.stringify(rootNode))
    await window.api.createNode(plainRootNode)
  }

  async function deleteNode(id: string) {
    if (!canvasId.value) return
    
    // Call API (DB Cascade will delete children)
    await window.api.deleteNode(id)
    
    // Refresh nodes
    await switchCanvas(canvasId.value, true)
  }

  return {
    nodes,
    edges,
    canvases,
    canvasId,
    selectedNodeId,
    selectedNode,
    chatPath,
    init,
    loadCanvases,
    switchCanvas,
    createNewCanvas,
    deleteCanvas,
    selectNode,
    addNode,
    addRootNode,
    deleteNode,
    updateNodePosition
  }
})

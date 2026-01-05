<script setup lang="ts">
import { watch, ref } from 'vue'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import { storeToRefs } from 'pinia'
import { useGraphStore } from '../stores/graphStore'

// Styles
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'

const store = useGraphStore()
const { nodes, edges } = storeToRefs(store)
const { onPaneReady, onNodeClick, onNodeDragStop, setCenter, onPaneContextMenu, onNodeContextMenu, project } = useVueFlow()

// Context Menu State
const menuVisible = ref(false)
const menuType = ref<'pane' | 'node'>('pane') // 'pane' or 'node'
const menuPosition = ref({ x: 0, y: 0 })
const graphPosition = ref({ x: 0, y: 0 }) 
const contextNodeId = ref<string | null>(null)

// Prompt Modal State
const isPromptModalOpen = ref(false)
const systemPrompt = ref('')

onPaneReady(({ fitView }) => {
  store.init(); // Load from DB
})

// Auto-focus logic
watch(() => store.selectedNodeId, (newId) => {
  if (!newId) return
  const node = nodes.value.find(n => n.id === newId)
  if (node) {
    setCenter(node.position.x, node.position.y, { duration: 800, zoom: 1.2 })
  }
})

onNodeClick(({ node }) => {
  store.selectNode(node.id)
  menuVisible.value = false
})

onNodeDragStop(({ node }) => {
  store.updateNodePosition(node.id, node.position.x, node.position.y)
})

onNodeContextMenu((event) => {
    event.event.preventDefault()
    menuVisible.value = true
    menuType.value = 'node'
    
    // Fix: Handle both MouseEvent and TouchEvent types
    const nativeEvent = event.event
    let clientX = 0
    let clientY = 0
    
    if ('clientX' in nativeEvent) {
        clientX = nativeEvent.clientX
        clientY = nativeEvent.clientY
    } else if ('touches' in nativeEvent && nativeEvent.touches.length > 0) {
        clientX = nativeEvent.touches[0].clientX
        clientY = nativeEvent.touches[0].clientY
    }

    menuPosition.value = { x: clientX, y: clientY }
    contextNodeId.value = event.node.id
})

onPaneContextMenu((event) => {
    event.preventDefault()
    menuVisible.value = true
    menuType.value = 'pane'
    menuPosition.value = { x: event.clientX, y: event.clientY }
    contextNodeId.value = null
})

const openPromptModal = () => {
  menuVisible.value = false
  isPromptModalOpen.value = true
  systemPrompt.value = "You are a helpful assistant." // Default
  
  const flowPane = document.querySelector('.vue-flow__pane')
  if (flowPane) {
      const bounds = flowPane.getBoundingClientRect()
      graphPosition.value = project({
          x: menuPosition.value.x - bounds.left,
          y: menuPosition.value.y - bounds.top
      })
  }
}

const resolvePrompt = async () => {
    // This function seems to be missing from previous replace, re-implementing logic
}

const confirmAddRoot = async () => {
  if (!systemPrompt.value.trim()) return
  
  try {
    await store.addRootNode(systemPrompt.value, graphPosition.value)
  } catch (error) {
    console.error('Failed to create root node:', error)
  } finally {
    isPromptModalOpen.value = false
  }
}

const handleDeleteNode = async () => {
    if (contextNodeId.value) {
        if (confirm('Delete this node and all its children?')) {
            await store.deleteNode(contextNodeId.value)
        }
    }
    menuVisible.value = false
}

const closeMenu = () => {
  menuVisible.value = false
}
</script>

<template>
  <div class="h-full w-full" @click="closeMenu">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      :default-viewport="{ zoom: 1.0 }"
      :min-zoom="0.2"
      :max-zoom="4"
    >
      <Background pattern-color="#333" :gap="20" />
      <Controls />
      <MiniMap />
    </VueFlow>

    <!-- Context Menu -->
    <div 
      v-if="menuVisible"
      class="fixed z-50 bg-gray-800 border border-gray-700 rounded shadow-lg py-1 w-48"
      :style="{ top: `${menuPosition.y}px`, left: `${menuPosition.x}px` }"
    >
      <button 
        v-if="menuType === 'pane'"
        @click.stop="openPromptModal"
        class="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 transition-colors"
      >
        New Root Node (Topic)
      </button>
      
      <button 
        v-if="menuType === 'node'"
        @click.stop="handleDeleteNode"
        class="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
      >
        Delete Node
      </button>
    </div>

    <!-- System Prompt Modal -->
    <div v-if="isPromptModalOpen" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-gray-800 border border-gray-700 rounded-lg shadow-xl w-[400px] p-6 text-white" @click.stop>
        <h2 class="text-lg font-semibold mb-4">New Topic</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-1">System Prompt / Role</label>
            <textarea 
              v-model="systemPrompt"
              rows="3"
              class="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 outline-none resize-none"
              placeholder="e.g., You are a Python expert..."
            ></textarea>
          </div>
          <div class="flex justify-end gap-2">
            <button @click="isPromptModalOpen = false" class="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancel</button>
            <button @click="confirmAddRoot" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-sm">Create</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* Override some VueFlow default styles for dark mode if needed */
.vue-flow__node {
  @apply bg-gray-700 border-gray-500 text-white rounded-md shadow-md;
}
.vue-flow__edge-path {
  @apply stroke-gray-400;
}
</style>

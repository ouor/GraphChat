<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useGraphStore } from '../stores/graphStore'
import { storeToRefs } from 'pinia'
import { Plus, Trash, Layout, Settings } from 'lucide-vue-next'
import SettingsModal from './SettingsModal.vue'

const store = useGraphStore()
const { canvases, canvasId } = storeToRefs(store)
const isCreating = ref(false)
const newCanvasName = ref('')
const isSettingsOpen = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

const startCreating = async () => {
  isCreating.value = true
  newCanvasName.value = `Project ${canvases.value.length + 1}`
  await nextTick()
  inputRef.value?.focus()
  inputRef.value?.select()
}

const confirmCreate = async () => {
  if (newCanvasName.value.trim()) {
    await store.createNewCanvas(newCanvasName.value)
  }
  isCreating.value = false
}

const handleSwitch = (id: string) => {
  store.switchCanvas(id)
}

const handleDelete = async (e: Event, id: string) => {
  e.stopPropagation()
  if (confirm('Are you sure you want to delete this project?')) {
    await store.deleteCanvas(id)
  }
}
</script>

<template>
  <div class="w-64 h-full bg-gray-900 border-r border-gray-700 flex flex-col">
    <!-- Header -->
    <div class="h-14 flex items-center px-4 border-b border-gray-800 bg-gray-950">
      <h1 class="font-bold text-lg text-blue-400 flex items-center gap-2">
        <Layout :size="20"/> GraphChat
      </h1>
    </div>

    <!-- Canvas List -->
    <div class="flex-grow overflow-y-auto p-2 space-y-1">
      <div 
        v-for="c in canvases" 
        :key="c.id"
        @click="handleSwitch(c.id)"
        class="group flex items-center justify-between px-3 py-2 rounded cursor-pointer transition-colors"
        :class="c.id === canvasId ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'"
      >
        <span class="truncate text-sm">{{ c.name }}</span>
        <button 
          @click="(e) => handleDelete(e, c.id)"
          class="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500 rounded transition-all"
          :class="c.id === canvasId ? 'text-white' : 'text-gray-400 hover:text-white'"
          title="Delete Project"
        >
          <Trash :size="14" />
        </button>
      </div>
    </div>

    <!-- Crate New Button -->
    <div class="p-4 border-t border-gray-800">
      <div v-if="isCreating" class="flex flex-col gap-2">
        <input 
          ref="inputRef"
          v-model="newCanvasName"
          type="text"
          @keydown.enter="confirmCreate"
          @keydown.esc="isCreating = false"
          @click.stop
          @mousedown.stop
          class="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:border-blue-500 outline-none"
        />
        <div class="flex gap-2">
          <button @click="confirmCreate" class="flex-1 bg-blue-600 hover:bg-blue-500 text-xs py-1 rounded">Create</button>
          <button @click="isCreating = false" class="flex-1 bg-gray-700 hover:bg-gray-600 text-xs py-1 rounded">Cancel</button>
        </div>
      </div>
      <button 
        v-else
        @click="startCreating"
        class="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded border border-gray-700 transition-colors text-sm"
      >
        <Plus :size="16" /> New Project
      </button>

      <!-- Settings Button -->
      <button 
        @click="isSettingsOpen = true"
        class="mt-2 w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white py-2 text-sm transition-colors"
      >
        <Settings :size="16" /> Settings
      </button>
    </div>
    
    <SettingsModal :is-open="isSettingsOpen" @close="isSettingsOpen = false" />
  </div>
</template>

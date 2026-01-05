<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const apiKey = ref('')
const isSaving = ref(false)

onMounted(async () => {
  const savedKey = await window.api.getSetting('OPENAI_API_KEY')
  if (savedKey) apiKey.value = savedKey
})

const save = async () => {
  isSaving.value = true
  await window.api.saveSetting('OPENAI_API_KEY', apiKey.value)
  isSaving.value = false
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-gray-800 border border-gray-700 rounded-lg shadow-xl w-[400px] p-6 text-white">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-lg font-semibold">Settings</h2>
        <button @click="$emit('close')" class="text-gray-400 hover:text-white">
          <X :size="20" />
        </button>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm text-gray-400 mb-1">OpenAI API Key</label>
          <input 
            v-model="apiKey"
            type="password"
            placeholder="sk-..."
            class="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 outline-none"
          />
          <p class="text-xs text-gray-500 mt-1">
            Stored locally in your database. Never shared.
          </p>
        </div>

        <div class="flex justify-end pt-2">
          <button 
            @click="save"
            :disabled="isSaving"
            class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
          >
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

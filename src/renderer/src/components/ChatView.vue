<script setup lang="ts">
import { ref, nextTick, watch, onMounted } from 'vue'
import { useGraphStore } from '../stores/graphStore'
import { storeToRefs } from 'pinia'
import MarkdownIt from 'markdown-it'

// Setup Markdown Parser
const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: true
})

const store = useGraphStore()
const { chatPath, selectedNode } = storeToRefs(store)
const userInput = ref('')
const messagesContainer = ref<HTMLElement | null>(null)

// Auto-scroll to bottom when messages change
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

watch(chatPath, scrollToBottom, { deep: true })

const sendMessage = () => {
  if (!userInput.value.trim()) return
  store.addNode(userInput.value)
  userInput.value = ''
}

const renderMarkdown = (text: string) => {
  return md.render(text || '')
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Header -->
    <div class="h-14 border-b border-gray-700 flex items-center px-4 bg-gray-800 justify-between flex-shrink-0">
      <h2 class="font-semibold text-lg">Chat Context</h2>
      <span class="text-xs text-gray-400 px-2 py-1 bg-gray-900 rounded truncate max-w-[150px]">
        {{ selectedNode?.label || 'No Node' }}
      </span>
    </div>

    <!-- Messages Area -->
    <div ref="messagesContainer" class="flex-grow p-4 overflow-y-auto space-y-6">
      <div v-if="chatPath.length === 0" class="text-gray-500 text-center mt-10">
        Start by selecting a node or typing a message.
      </div>
      
      <div v-for="node in chatPath" :key="node.id" class="flex flex-col space-y-4">
        
        <!-- Root Node -->
        <div v-if="node.type === 'root'" class="flex flex-col self-center items-center w-full my-4">
            <span class="text-xs text-gray-500 mb-1 px-1 uppercase tracking-wider font-semibold">System Prompt</span>
            <div class="px-4 py-3 rounded-lg text-sm text-center bg-gray-800/50 border border-gray-700 text-gray-300 shadow-sm max-w-[90%] markdown-body"
                 v-html="renderMarkdown(node.content)">
            </div>
        </div>

        <!-- Chat Node -->
        <template v-else>
          <!-- User Question -->
          <div v-if="node.question" class="flex flex-col self-end items-end max-w-[90%]">
            <span class="text-xs text-gray-400 mb-1 px-1">User</span>
            <div class="p-3 rounded-lg text-sm leading-relaxed shadow-sm bg-blue-600 text-white rounded-br-none whitespace-pre-wrap">
              {{ node.question }}
            </div>
          </div>

          <!-- AI Answer -->
          <div class="flex flex-col self-start items-start max-w-[90%]">
            <span class="text-xs text-gray-400 mb-1 px-1">Assistant</span>
            <div class="p-3 rounded-lg text-sm leading-relaxed shadow-sm bg-gray-700 text-gray-100 rounded-bl-none markdown-body"
            >
              <div v-if="node.content" v-html="renderMarkdown(node.content)"></div>
              <span v-if="!node.content && node.id === selectedNode?.id" class="text-gray-400 italic animate-pulse">Thinking...</span>
            </div>
          </div>
        </template>

      </div>
    </div>

    <!-- Input Area -->
    <div class="p-4 border-t border-gray-700 bg-gray-800 flex-shrink-0">
      <div class="relative">
        <input 
          v-model="userInput"
          @keydown.enter="sendMessage"
          type="text" 
          placeholder="Type a message..."
          class="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors text-white placeholder-gray-500"
        />
      </div>
    </div>
  </div>
</template>

<style>
/* Simple Markdown Styles for Chat */
.markdown-body p {
  margin-bottom: 0.5em;
}
.markdown-body p:last-child {
  margin-bottom: 0;
}
.markdown-body pre {
  background-color: #1f2937; /* gray-800 */
  padding: 0.5rem;
  border-radius: 0.25rem;
  overflow-x: auto;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}
.markdown-body code {
  background-color: rgba(255,255,255,0.1);
  padding: 0.1em 0.3em;
  border-radius: 0.2em;
  font-family: monospace;
}
.markdown-body ul, .markdown-body ol {
  padding-left: 1.2em;
  margin-bottom: 0.5em;
  list-style-type: disc;
}
.markdown-body ol {
  list-style-type: decimal;
}
.markdown-body a {
  color: #60a5fa; /* blue-400 */
  text-decoration: underline;
}
</style>

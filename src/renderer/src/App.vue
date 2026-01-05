<script setup lang="ts">
import SplitView from './components/SplitView.vue'
import GraphView from './components/GraphView.vue'
import ChatView from './components/ChatView.vue'
import Sidebar from './components/Sidebar.vue'
</script>

<template>
  <SplitView>
    <template #sidebar>
      <Sidebar />
    </template>
    
    <template #graph>
      <GraphView />
    </template>
    
    <template #chat>
      <ChatView />
    </template>
  </SplitView>
</template>

<style>
/* Global styles if needed */
html, body, #app {
  height: 100%;
  width: 100%;
  margin: 0;
  overflow: hidden;
}
</style>

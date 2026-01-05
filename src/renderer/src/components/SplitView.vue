<template>
  <div class="flex h-screen w-screen bg-gray-900 text-white overflow-hidden">
    <!-- Sidebar (Optional Slot) -->
    <slot name="sidebar"></slot>

    <!-- Main Content (Graph) -->
    <div class="relative flex-grow border-r border-gray-700 bg-gray-950">
      <slot name="graph"></slot>
    </div>

    <!-- Right Panel: Chat View -->
    <div class="w-[400px] flex-shrink-0 flex flex-col bg-gray-800">
      <slot name="chat"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
// Basic layout component for split view
</script>

<style scoped>
/* Optional: Add resize handle styles if needed later */
</style>

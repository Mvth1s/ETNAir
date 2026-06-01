<template>
  <div v-if="data" class="json-viewer">
    <pre>{{ JSON.stringify(data, null, 2) }}</pre>
  </div>
</template>

<script setup>
defineProps({ data: [Object, Array] })
</script>

<style scoped>
.json-viewer {
  background: #0f0f0f;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
}

pre {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.8rem;
  color: #a8ff78;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>

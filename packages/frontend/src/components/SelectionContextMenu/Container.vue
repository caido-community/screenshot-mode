<script setup lang="ts">
import Button from "primevue/button";

const { x, y, visible } = defineProps<{
  x: number;
  y: number;
  visible: boolean;
}>();

const emit = defineEmits<{
  highlight: [];
  redact: [];
  hideHeader: [];
  close: [];
}>();
</script>

<template>
  <div
    v-if="visible"
    class="fixed z-detached flex gap-1 rounded border border-line-default bg-surface-page p-1"
    :style="{ top: `${y}px`, left: `${x}px` }"
  >
    <Button
      label="Highlight"
      icon="fas fa-highlighter"
      severity="contrast"
      size="small"
      text
      @click="emit('highlight')"
    />

    <Button
      label="Redact"
      icon="fas fa-mask"
      severity="contrast"
      size="small"
      text
      @click="emit('redact')"
    />

    <Button
      label="Hide Header"
      icon="fas fa-eye-slash"
      severity="contrast"
      size="small"
      text
      @click="emit('hideHeader')"
    />
  </div>
</template>

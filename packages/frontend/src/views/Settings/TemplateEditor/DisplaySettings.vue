<script setup lang="ts">
import ToggleSwitch from "primevue/toggleswitch";

const showTimestamp = defineModel<boolean>({ required: true });
const showResponseInfo = defineModel<boolean>("showResponseInfo", {
  required: true,
});
</script>

<template>
  <div class="rounded border border-line-default p-4">
    <div class="mb-3 flex items-center gap-2">
      <div
        class="flex h-5 w-5 items-center justify-center rounded bg-fill-neutral-subtle"
      >
        <i class="fas fa-info-circle text-caption text-fg-subtle" />
      </div>
      <label class="text-caption font-medium text-fg-default">Metadata</label>
    </div>
    <div class="flex items-center justify-between">
      <label class="text-caption text-fg-default">Show Timestamp</label>
      <ToggleSwitch v-model="showTimestamp" />
    </div>
    <div class="mt-2 flex items-center justify-between">
      <label class="text-caption text-fg-default">Show Response Info</label>
      <ToggleSwitch v-model="showResponseInfo" />
    </div>
  </div>
</template>

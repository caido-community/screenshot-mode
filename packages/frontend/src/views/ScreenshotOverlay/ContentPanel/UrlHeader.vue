<script setup lang="ts">
import { isPresent } from "@/utils/optional";

const { url, sni } = defineProps<{
  url: string;
  sni: string | undefined;
}>();
</script>

<template>
  <div
    class="flex flex-wrap items-start gap-4 overflow-hidden border-b border-line-default bg-surface-raised px-4 py-2"
  >
    <div class="flex min-w-0 items-start gap-2">
      <span
        class="shrink-0 py-1 text-caption font-medium uppercase text-fg-muted"
        >URL</span
      >
      <code
        class="break-all rounded bg-fill-neutral-subtle px-2 py-1 font-mono text-caption text-fg-strong"
      >
        {{ url }}
      </code>
    </div>
    <div v-if="isPresent(sni)" class="flex min-w-0 items-start gap-2">
      <span
        class="shrink-0 py-1 text-caption font-medium uppercase text-fg-muted"
        >SNI</span
      >
      <code
        class="break-all rounded bg-fill-neutral-subtle px-2 py-1 font-mono text-caption text-fg-secondary"
      >
        {{ sni }}
      </code>
    </div>
  </div>
</template>

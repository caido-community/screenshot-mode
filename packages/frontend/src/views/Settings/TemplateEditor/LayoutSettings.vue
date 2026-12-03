<script setup lang="ts">
import SelectButton from "primevue/selectbutton";

import { Disposition, type Disposition as DispositionType } from "@/types";

const model = defineModel<DispositionType>({ required: true });

const dispositionOptions = [
  { label: "Side by Side", value: Disposition.Horizontal },
  { label: "Stacked", value: Disposition.Vertical },
];
</script>

<template>
  <div class="rounded border border-line-default p-4">
    <div class="mb-3 flex items-center gap-2">
      <div
        class="flex h-5 w-5 items-center justify-center rounded bg-fill-neutral-subtle"
      >
        <i class="fas fa-columns text-caption text-fg-subtle" />
      </div>
      <label class="text-caption font-medium text-fg-default"
        >Default Layout</label
      >
    </div>
    <SelectButton
      v-model="model"
      :options="dispositionOptions"
      option-label="label"
      option-value="value"
      :allow-empty="false"
    />
  </div>
</template>

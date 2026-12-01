<script setup lang="ts">
import SelectButton from "primevue/selectbutton";
import Textarea from "primevue/textarea";
import { computed, ref } from "vue";

import {
  HeaderHideTarget,
  type HeaderHideTarget as HeaderHideTargetType,
  type HiddenHeaders,
} from "@/types";

const model = defineModel<HiddenHeaders>({ required: true });

const headerTargetOptions = [
  { label: "Both", value: HeaderHideTarget.Both },
  { label: "Request", value: HeaderHideTarget.Request },
  { label: "Response", value: HeaderHideTarget.Response },
];

const headerTarget = ref<HeaderHideTargetType>(HeaderHideTarget.Both);

const headersText = computed({
  get: () => model.value[headerTarget.value].join("\n"),
  set: (value: string) => {
    const headers = value
      .split("\n")
      .map((h) => h.trim())
      .filter((h) => h.length > 0);
    model.value = { ...model.value, [headerTarget.value]: headers };
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col rounded border border-line-default p-4">
    <div class="mb-2 flex items-center gap-2">
      <div
        class="flex h-5 w-5 items-center justify-center rounded bg-fill-neutral-subtle"
      >
        <i class="fas fa-eye-slash text-caption text-fg-subtle" />
      </div>
      <label class="text-caption font-medium text-fg-default"
        >Headers to Hide</label
      >
    </div>
    <p class="mb-2 text-caption text-fg-muted">
      One header per line. Prefix with ! to always show
    </p>
    <SelectButton
      v-model="headerTarget"
      :options="headerTargetOptions"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      class="mb-2 w-full"
    />
    <Textarea
      v-model="headersText"
      placeholder="Enter headers to hide, one per line"
      class="min-h-32 w-full flex-1 resize-y font-mono text-caption"
    />
  </div>
</template>

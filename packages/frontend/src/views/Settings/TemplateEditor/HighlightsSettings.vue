<script setup lang="ts">
import Button from "primevue/button";

import { HighlightRulesList } from "@/components/HighlightRulesList";
import {
  HighlightMode,
  type HighlightRule,
  MatchMode,
  RuleTarget,
} from "@/types";
import { DEFAULT_HIGHLIGHT_COLOR } from "@/utils/color";

const model = defineModel<HighlightRule[]>({ required: true });

function handleAdd(): void {
  const newRule: HighlightRule = {
    id: crypto.randomUUID(),
    regex: "",
    target: RuleTarget.Request,
    color: DEFAULT_HIGHLIGHT_COLOR,
    mode: HighlightMode.Highlight,
    matchMode: MatchMode.Regex,
  };
  model.value = [...model.value, newRule];
}

function handleUpdate(rules: HighlightRule[]): void {
  model.value = rules;
}
</script>

<template>
  <div class="rounded border border-line-default p-4">
    <div class="mb-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div
          class="flex h-5 w-5 items-center justify-center rounded bg-fill-neutral-subtle"
        >
          <i class="fas fa-highlighter text-caption text-fg-subtle" />
        </div>
        <label class="text-caption font-medium text-fg-default"
          >Default Highlights</label
        >
      </div>
      <Button
        icon="fas fa-plus"
        size="small"
        severity="contrast"
        @click="handleAdd"
      />
    </div>
    <p class="mb-3 text-caption text-fg-muted">Regex patterns to highlight</p>
    <HighlightRulesList :rules="model" @update="handleUpdate" />
  </div>
</template>

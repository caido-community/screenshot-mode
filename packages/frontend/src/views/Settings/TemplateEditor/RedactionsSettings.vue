<script setup lang="ts">
import Button from "primevue/button";

import { RedactionRulesList } from "@/components/RedactionRulesList";
import {
  MatchMode,
  RedactionMode,
  type RedactionRule,
  RuleTarget,
} from "@/types";

const model = defineModel<RedactionRule[]>({ required: true });

function handleAdd(): void {
  const newRule: RedactionRule = {
    id: crypto.randomUUID(),
    regex: "",
    target: RuleTarget.Request,
    mode: RedactionMode.Blur,
    useCaptureGroups: false,
    selectedGroups: [],
    matchMode: MatchMode.Regex,
  };
  model.value = [...model.value, newRule];
}

function handleUpdate(rules: RedactionRule[]): void {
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
          <i class="fas fa-mask text-caption text-fg-subtle" />
        </div>
        <label class="text-caption font-medium text-fg-default"
          >Default Redactions</label
        >
      </div>
      <Button
        icon="fas fa-plus"
        size="small"
        severity="contrast"
        @click="handleAdd"
      />
    </div>
    <p class="mb-3 text-caption text-fg-muted">Regex patterns to redact</p>
    <RedactionRulesList :rules="model" @update="handleUpdate" />
  </div>
</template>

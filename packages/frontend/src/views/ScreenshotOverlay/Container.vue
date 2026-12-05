<script setup lang="ts">
import { storeToRefs } from "pinia";
import Button from "primevue/button";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import { ContentPanel } from "./ContentPanel";
import SettingsPanel from "./SettingsPanel.vue";
import { useCrop } from "./useCrop";
import { type ContentPanelExposed, useForm } from "./useForm";
import { useRequestData } from "./useRequestData";
import VariantSelect from "./VariantSelect.vue";

import { useSDK } from "@/plugins/sdk";
import { closeOverlay, getOverlayState } from "@/stores/overlay";
import { useTabsStore } from "@/stores/tabs";
import { useTemplatesStore } from "@/stores/templates";
import {
  HighlightMode,
  type HighlightRule,
  MatchMode,
  RedactionMode,
  type RedactionRule,
  type RuleTarget,
  type ScreenshotSettings,
} from "@/types";
import { delay } from "@/utils/async";
import { DEFAULT_HIGHLIGHT_COLOR } from "@/utils/color";
import { isPresent } from "@/utils/optional";
import {
  captureAndCopyToClipboard,
  captureAndDownload,
} from "@/utils/screenshot";

const DEFAULT_REDACTION_TEXT = "[REDACTED]";

const sdk = useSDK();
const {
  requestRaw,
  responseRaw,
  urlInfo,
  responseInfo,
  requestVariants,
  responseVariants,
  selectedRequestId,
  selectedResponseId,
  loadFromSession,
  loadFromRequest,
  selectRequestVariant,
  selectResponseVariant,
} = useRequestData();
const {
  getTabSettings,
  setTabSettingsFromTemplate,
  updateTabSettings,
  getSplitterSizes,
  setSplitterSizes,
  getSelectedTemplateId,
  setSelectedTemplateId,
} = useTabsStore();
const templatesStore = useTemplatesStore();
const { defaultTemplateId } = storeToRefs(templatesStore);
const overlayState = getOverlayState();

const settings = ref<ScreenshotSettings | undefined>(undefined);
const selectedTemplateId = ref<string>("");

const contentPanelComponentRef = ref<ContentPanelExposed | undefined>(
  undefined,
);

const isVisible = computed(() => overlayState.value.isOpen);
const sessionId = computed(() => overlayState.value.sessionId);
const target = computed(() => overlayState.value.target);
const tabKey = computed(() => sessionId.value ?? target.value?.requestId);
const { handleSaveAsNewTemplate, handleUpdateCurrentTemplate } = useForm(
  settings,
  tabKey,
  selectedTemplateId,
);
const splitterSizes = computed(() => {
  const key = tabKey.value;
  if (key === undefined) return [50, 50] as [number, number];
  return getSplitterSizes(key);
});

const {
  cropMaxHeight,
  restoreCropHeight,
  handleCropDragStart,
  handleCropReset,
} = useCrop(tabKey, () =>
  contentPanelComponentRef.value?.getCaptureRootElement(),
);

async function loadOverlayData(): Promise<void> {
  const key = tabKey.value;
  if (key === undefined) {
    return;
  }

  settings.value = getTabSettings(key);
  selectedTemplateId.value =
    getSelectedTemplateId(key) ?? defaultTemplateId.value;
  restoreCropHeight();

  if (isPresent(sessionId.value)) {
    await loadFromSession();
    return;
  }

  if (isPresent(target.value)) {
    await loadFromRequest(target.value);
  }
}

function handleSettingsChange(newSettings: ScreenshotSettings): void {
  const key = tabKey.value;
  if (key === undefined) {
    return;
  }

  settings.value = updateTabSettings(key, newSettings);
}

function handleTemplateChange(templateId: string): void {
  const key = tabKey.value;
  if (key === undefined) {
    return;
  }

  selectedTemplateId.value = templateId;
  settings.value = setTabSettingsFromTemplate(key, templateId);
  setSelectedTemplateId(key, templateId);
}

function handleResetToTemplate(): void {
  const key = tabKey.value;
  if (key === undefined) {
    return;
  }

  settings.value = setTabSettingsFromTemplate(key, selectedTemplateId.value);
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && isVisible.value) {
    closeOverlay();
  }
}

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    closeOverlay();
  }
}

function formatTimestamp(): string {
  return new Date().toLocaleString();
}

async function handleScreenshot(action: "disk" | "clipboard"): Promise<void> {
  const contentEl = contentPanelComponentRef.value?.getCaptureRootElement();
  if (contentEl === undefined) {
    sdk.window.showToast("Content panel not ready", { variant: "error" });
    return;
  }
  contentPanelComponentRef.value?.clearSelectionsForCapture();
  await delay(50);

  let result;
  if (action === "disk") {
    result = await captureAndDownload(contentEl);
  } else {
    result = await captureAndCopyToClipboard(contentEl);
  }

  if (result.success) {
    const message =
      action === "disk"
        ? "Screenshot saved!"
        : "Screenshot copied to clipboard!";
    sdk.window.showToast(message, { variant: "success" });
  } else {
    sdk.window.showToast(`Failed: ${result.error}`, { variant: "error" });
  }
}

function handleAddHighlight(regex: string, target: RuleTarget): void {
  if (!isPresent(settings.value)) return;

  const newRule: HighlightRule = {
    id: crypto.randomUUID(),
    regex,
    target,
    mode: HighlightMode.Highlight,
    color: DEFAULT_HIGHLIGHT_COLOR,
    matchMode: MatchMode.String,
  };

  handleSettingsChange({
    ...settings.value,
    highlights: [...settings.value.highlights, newRule],
  });
}

function handleAddRedaction(regex: string, target: RuleTarget): void {
  if (!isPresent(settings.value)) return;

  const newRule: RedactionRule = {
    id: crypto.randomUUID(),
    regex,
    target,
    mode: RedactionMode.Replace,
    replacementText: DEFAULT_REDACTION_TEXT,
    useCaptureGroups: false,
    selectedGroups: [],
    matchMode: MatchMode.String,
  };

  handleSettingsChange({
    ...settings.value,
    redactions: [...settings.value.redactions, newRule],
  });
}

function handleAddHiddenHeader(headerName: string): void {
  if (!isPresent(settings.value)) return;
  if (settings.value.headersToHide.both.includes(headerName)) return;

  handleSettingsChange({
    ...settings.value,
    headersToHide: {
      ...settings.value.headersToHide,
      both: [...settings.value.headersToHide.both, headerName],
    },
  });
}

watch([isVisible, tabKey], () => {
  if (isVisible.value) {
    loadOverlayData();
  }
});

onMounted(() => {
  document.addEventListener("keydown", handleKeydown);
  if (isVisible.value) {
    loadOverlayData();
  }
});

onUnmounted(() => {
  document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isVisible"
      class="fixed inset-0 z-screenshot-overlay flex items-center justify-center bg-black/60"
      @click="handleBackdropClick"
    >
      <!-- eslint-disable design/no-arbitrary-value -- the overlay sizes itself to the viewport, which is a measurement rather than a design value -->
      <div
        class="flex h-[90vh] w-[95vw] flex-col overflow-hidden rounded border border-line-default bg-surface-raised"
      >
        <!-- eslint-enable design/no-arbitrary-value -->
        <div
          class="flex items-center justify-between border-b border-line-default px-4 py-3"
        >
          <div class="flex items-center gap-3">
            <h2 class="text-heading font-bold text-fg-strong">
              Screenshot Mode
            </h2>
            <Button
              label="Save Screenshot"
              icon="fas fa-download"
              size="small"
              @click="handleScreenshot('disk')"
            />
            <Button
              label="Copy To Clipboard"
              icon="fas fa-copy"
              size="small"
              @click="handleScreenshot('clipboard')"
            />
          </div>
          <div class="flex items-center gap-3">
            <VariantSelect
              label="Request"
              :variants="requestVariants"
              :selected-id="selectedRequestId"
              @select="selectRequestVariant"
            />
            <VariantSelect
              label="Response"
              :variants="responseVariants"
              :selected-id="selectedResponseId"
              @select="selectResponseVariant"
            />
            <button
              class="rounded p-1 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg-default"
              @click="closeOverlay"
            >
              <i class="fas fa-times text-heading" />
            </button>
          </div>
        </div>

        <div class="flex flex-1 overflow-hidden">
          <div
            class="w-1/4 min-w-64 overflow-y-auto border-r border-line-default p-4"
          >
            <SettingsPanel
              v-if="isPresent(settings)"
              :settings="settings"
              :selected-template-id="selectedTemplateId"
              @update="handleSettingsChange"
              @template-change="handleTemplateChange"
              @reset-to-template="handleResetToTemplate"
              @save-as-new-template="handleSaveAsNewTemplate"
              @update-current-template="handleUpdateCurrentTemplate"
            />
          </div>

          <div class="flex flex-1 flex-col overflow-hidden bg-surface-page">
            <div class="flex flex-1 justify-center overflow-auto">
              <ContentPanel
                v-if="isPresent(settings)"
                ref="contentPanelComponentRef"
                :settings="settings"
                :request-raw="requestRaw"
                :response-raw="responseRaw"
                :url="urlInfo.url"
                :sni="urlInfo.sni"
                :splitter-sizes="splitterSizes"
                :crop-max-height="cropMaxHeight"
                :response-info="
                  settings.showResponseInfo ? responseInfo : undefined
                "
                :timestamp="
                  settings.showTimestamp ? formatTimestamp() : undefined
                "
                @add-highlight="handleAddHighlight"
                @add-redaction="handleAddRedaction"
                @add-hidden-header="handleAddHiddenHeader"
                @update-splitter-sizes="
                  (sizes) => {
                    const key = tabKey;
                    if (key !== undefined) setSplitterSizes(key, sizes);
                  }
                "
                @crop-drag-start="handleCropDragStart"
              />
            </div>
            <button
              v-if="isPresent(cropMaxHeight)"
              class="shrink-0 border-t border-line-default bg-surface-raised px-2 py-1 text-caption text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg-default"
              @click="handleCropReset"
            >
              Reset Height
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

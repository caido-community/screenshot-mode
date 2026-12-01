<script setup lang="ts">
import { storeToRefs } from "pinia";
import Button from "primevue/button";
import ButtonGroup from "primevue/buttongroup";
import InputNumber from "primevue/inputnumber";
import InputText from "primevue/inputtext";
import Menu from "primevue/menu";
import Popover from "primevue/popover";
import Select from "primevue/select";
import SelectButton from "primevue/selectbutton";
import Slider from "primevue/slider";
import Textarea from "primevue/textarea";
import ToggleSwitch from "primevue/toggleswitch";
import { computed, ref } from "vue";

import { HighlightRulesList } from "@/components/HighlightRulesList";
import { RedactionRulesList } from "@/components/RedactionRulesList";
import { useTemplatesStore } from "@/stores/templates";
import {
  Disposition,
  type Disposition as DispositionType,
  HeaderHideTarget,
  type HeaderHideTarget as HeaderHideTargetType,
  HighlightMode,
  type HighlightRule,
  MatchMode,
  RedactionMode,
  type RedactionRule,
  RuleTarget,
  type ScreenshotSettings,
  type Template,
  WidthMode,
  type WidthSetting,
} from "@/types";
import { DEFAULT_HIGHLIGHT_COLOR } from "@/utils/color";

const { settings, selectedTemplateId } = defineProps<{
  settings: ScreenshotSettings;
  selectedTemplateId: string;
}>();

const emit = defineEmits<{
  update: [settings: ScreenshotSettings];
  templateChange: [templateId: string];
  resetToTemplate: [];
  saveAsNewTemplate: [name: string];
  updateCurrentTemplate: [];
}>();

const op = ref<InstanceType<typeof Popover> | undefined>(undefined);
const newTemplateName = ref("");

const templatesStore = useTemplatesStore();
const { templates } = storeToRefs(templatesStore);

const selectedTemplate = computed({
  get: () => selectedTemplateId,
  set: (value: string) => {
    emit("templateChange", value);
  },
});

function getTemplateLabel(template: Template): string {
  return template.name;
}

const dispositionOptions = [
  { label: "Side by Side", value: Disposition.Horizontal },
  { label: "Stacked", value: Disposition.Vertical },
];

const widthOptions = [
  { label: "Full Width", value: WidthMode.Full },
  { label: "Custom (px)", value: WidthMode.Pixel },
  { label: "A4 (595px)", value: WidthMode.A4 },
  { label: "Letter (612px)", value: WidthMode.Letter },
];

const headerTargetOptions = [
  { label: "Both", value: HeaderHideTarget.Both },
  { label: "Request", value: HeaderHideTarget.Request },
  { label: "Response", value: HeaderHideTarget.Response },
];

const headerTarget = ref<HeaderHideTargetType>(HeaderHideTarget.Both);

const headersText = computed({
  get: () => settings.headersToHide[headerTarget.value].join("\n"),
  set: (value: string) => {
    const headers = value
      .split("\n")
      .map((h) => h.trim())
      .filter((h) => h.length > 0);
    emit("update", {
      ...settings,
      headersToHide: {
        ...settings.headersToHide,
        [headerTarget.value]: headers,
      },
    });
  },
});

const disposition = computed({
  get: () => settings.disposition,
  set: (value: DispositionType) => {
    emit("update", { ...settings, disposition: value });
  },
});

const widthMode = computed({
  get: () => settings.width.mode,
  set: (value: WidthMode) => {
    let newWidth: WidthSetting;
    if (value === WidthMode.Pixel) {
      newWidth = { mode: WidthMode.Pixel, value: 800 };
    } else if (value === WidthMode.A4) {
      newWidth = { mode: WidthMode.A4 };
    } else if (value === WidthMode.Letter) {
      newWidth = { mode: WidthMode.Letter };
    } else {
      newWidth = { mode: WidthMode.Full };
    }
    emit("update", { ...settings, width: newWidth });
  },
});

const caidoEditorFontSize = Number.parseInt(
  getComputedStyle(document.documentElement).getPropertyValue(
    "--c-editor-font-size",
  ),
  10,
);

const fontSize = computed({
  get: () =>
    settings.fontSize ??
    (Number.isNaN(caidoEditorFontSize) ? 13 : caidoEditorFontSize),
  set: (value: number) => emit("update", { ...settings, fontSize: value }),
});

const widthPixelValue = computed({
  get: () =>
    settings.width.mode === WidthMode.Pixel ? settings.width.value : 800,
  set: (value: number) => {
    if (settings.width.mode === WidthMode.Pixel) {
      emit("update", {
        ...settings,
        width: { mode: WidthMode.Pixel, value },
      });
    }
  },
});

function handleHighlightsChange(highlights: HighlightRule[]): void {
  emit("update", { ...settings, highlights });
}

function handleRedactionsChange(redactions: RedactionRule[]): void {
  emit("update", { ...settings, redactions });
}

function handleAddHighlight(): void {
  const newRule: HighlightRule = {
    id: crypto.randomUUID(),
    regex: "",
    target: RuleTarget.Request,
    color: DEFAULT_HIGHLIGHT_COLOR,
    mode: HighlightMode.Highlight,
    matchMode: MatchMode.Regex,
  };
  emit("update", {
    ...settings,
    highlights: [...settings.highlights, newRule],
  });
}

function handleAddRedaction(): void {
  const newRule: RedactionRule = {
    id: crypto.randomUUID(),
    regex: "",
    target: RuleTarget.Request,
    mode: RedactionMode.Blur,
    useCaptureGroups: false,
    selectedGroups: [],
    matchMode: MatchMode.Regex,
  };
  emit("update", {
    ...settings,
    redactions: [...settings.redactions, newRule],
  });
}

const menu = ref<InstanceType<typeof Menu> | undefined>(undefined);
const menuItems = [
  {
    label: "Save As New Template",
    icon: "fas fa-plus",
    command: (event: { originalEvent: Event }) => {
      toggleCreatePopover(event.originalEvent);
    },
  },
];

function toggleMenu(event: Event) {
  menu.value?.toggle(event);
}

function toggleCreatePopover(event: Event) {
  newTemplateName.value = "";
  op.value?.toggle(event);
}

function createTemplate() {
  if (newTemplateName.value.trim() !== "") {
    emit("saveAsNewTemplate", newTemplateName.value.trim());
    op.value?.hide();
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <label class="mb-2 block text-caption font-medium text-fg-default">
        Template
      </label>
      <div class="flex items-center gap-2">
        <Select
          v-model="selectedTemplate"
          :options="templates"
          :option-label="getTemplateLabel"
          option-value="id"
          class="flex-1"
          append-to="self"
        />
        <Button
          icon="fas fa-rotate-right"
          size="small"
          severity="contrast"
          title="Reset to template defaults"
          @click="emit('resetToTemplate')"
        />

        <ButtonGroup>
          <Button
            label="Update"
            icon="fas fa-save"
            size="small"
            title="Update current template"
            @click="emit('updateCurrentTemplate')"
          />
          <Button
            icon="fas fa-caret-down"
            size="small"
            title="Template actions"
            @click="toggleMenu"
          />
        </ButtonGroup>
        <Menu ref="menu" :model="menuItems" popup />
        <Popover ref="op" append-to="body">
          <div class="flex flex-col gap-2 p-1">
            <span class="font-medium text-fg-default">New Template</span>
            <InputText
              v-model="newTemplateName"
              placeholder="Template Name"
              class="w-64"
              @keydown.enter="createTemplate"
            />
            <Button
              label="Create"
              size="small"
              :disabled="newTemplateName.trim() === ''"
              @click="createTemplate"
            />
          </div>
        </Popover>
      </div>
    </div>

    <div>
      <div class="mb-2">
        <label class="block text-caption font-medium text-fg-default">
          Headers to Hide
        </label>
        <p class="text-caption text-fg-muted">
          One header per line. Prefix with ! to always show
        </p>
      </div>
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
        rows="4"
        placeholder="Enter headers to hide"
        class="w-full font-mono text-caption"
      />
    </div>

    <div>
      <label class="mb-2 block text-caption font-medium text-fg-default">
        Layout
      </label>
      <SelectButton
        v-model="disposition"
        :options="dispositionOptions"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        class="w-full"
      />
    </div>

    <div>
      <label class="mb-2 block text-caption font-medium text-fg-default">
        Content Width
      </label>
      <div class="flex items-center gap-2">
        <Select
          v-model="widthMode"
          :options="widthOptions"
          option-label="label"
          option-value="value"
          class="w-40"
          append-to="self"
        />
        <InputNumber
          v-if="settings.width.mode === WidthMode.Pixel"
          v-model="widthPixelValue"
          :min="200"
          :max="2000"
          suffix="px"
          class="w-32"
        />
      </div>
    </div>

    <div>
      <div class="mb-2 flex items-center justify-between">
        <label class="text-caption font-medium text-fg-default">
          Font Size
        </label>
        <span class="text-caption text-fg-muted">{{ fontSize }}px</span>
      </div>
      <Slider v-model="fontSize" :min="8" :max="24" :step="1" class="mx-2" />
    </div>

    <div>
      <label class="mb-2 block text-caption font-medium text-fg-default">
        Metadata
      </label>
      <div class="flex items-center justify-between">
        <label class="text-caption text-fg-default">Show Timestamp</label>
        <ToggleSwitch
          :model-value="settings.showTimestamp"
          @update:model-value="
            emit('update', { ...settings, showTimestamp: $event })
          "
        />
      </div>
      <div class="mt-2 flex items-center justify-between">
        <label class="text-caption text-fg-default">Show Response Info</label>
        <ToggleSwitch
          :model-value="settings.showResponseInfo"
          @update:model-value="
            emit('update', { ...settings, showResponseInfo: $event })
          "
        />
      </div>
    </div>

    <div>
      <div class="mb-2 flex items-center justify-between">
        <label class="text-caption font-medium text-fg-default"
          >Highlights</label
        >
        <Button
          icon="fas fa-plus"
          size="small"
          severity="contrast"
          @click="handleAddHighlight"
        />
      </div>
      <HighlightRulesList
        :rules="settings.highlights"
        in-overlay
        @update="handleHighlightsChange"
      />
    </div>

    <div>
      <div class="mb-2 flex items-center justify-between">
        <label class="text-caption font-medium text-fg-default"
          >Redactions</label
        >
        <Button
          icon="fas fa-plus"
          size="small"
          severity="contrast"
          @click="handleAddRedaction"
        />
      </div>
      <RedactionRulesList
        :rules="settings.redactions"
        in-overlay
        @update="handleRedactionsChange"
      />
    </div>
  </div>
</template>

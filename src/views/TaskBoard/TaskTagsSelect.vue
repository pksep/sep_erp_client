<template>
  <div ref="wrapperRef" class="tags-select">
    <!-- Trigger -->
    <button
      class="tags-select__trigger"
      data-tour-id="TaskTagsSelect-Button-NeVybran-1"
      :class="{ 'tags-select__trigger--active': state.isOpen }"
      :data-testid="`${props.dataTestid}-Trigger`"
      :disabled="props.disabled"
      @click="toggle"
    >
      <template v-if="selectedTags.length">
        <YBadges
          v-if="props.semanticColors"
          class="tags-select__badge"
          disabled
          :text="selectedTags[0].label"
          :type="getTaskTagBadgeType(selectedTags[0].color)"
        />
        <span
          v-else
          class="tags-select__badge"
          :style="{
            color: selectedTags[0].color,
            backgroundColor: selectedTags[0].bg
          }"
        >
          {{ selectedTags[0].label }}
        </span>
        <span
          v-if="selectedTags.length > 1"
          ref="miniOptionsAnchorRef"
          class="tags-select__count-wrap"
          @mouseenter="showFixedMiniOptions"
          @mouseleave="scheduleFixedMiniOptionsClose"
        >
          <span class="tags-select__count">+{{ selectedTags.length - 1 }}</span>
          <Teleport to="body" :disabled="!props.fixedDropdown">
            <div
              v-show="!props.fixedDropdown || state.isMiniOptionsOpen"
              ref="miniOptionsRef"
              class="tags-select__mini-options"
              :class="{
                'tags-select__mini-options--fixed': props.fixedDropdown
              }"
              :style="props.fixedDropdown ? fixedMiniOptionsStyle : undefined"
              @click.stop
              @mouseenter="cancelFixedMiniOptionsClose"
              @mouseleave="scheduleFixedMiniOptionsClose"
            >
              <div class="tags-select__mini-options-inner">
                <div
                  v-for="tag in selectedTags.slice(1)"
                  :key="tag.value"
                  class="tags-select__mini-item"
                >
                  <YBadges
                    v-if="props.semanticColors"
                    class="tags-select__tag-badge"
                    disabled
                    :text="tag.label"
                    :type="getTaskTagBadgeType(tag.color)"
                  />
                  <span
                    v-else
                    class="tags-select__tag-badge"
                    :style="{ color: tag.color, backgroundColor: tag.bg }"
                  >
                    {{ tag.label }}
                  </span>
                  <span
                    v-if="props.allowRemove"
                    class="tags-select__mini-remove"
                    @click.stop="toggleTag(tag.value)"
                  >
                    <YIcon
                      color="var(--text-secondary)"
                      name="cross-large"
                      :height="10"
                      :width="10"
                    />
                  </span>
                </div>
              </div>
            </div>
          </Teleport>
        </span>
        <span
          v-if="!props.disallowNull && props.allowRemove"
          class="tags-select__clear"
          :data-testid="`${props.dataTestid}-Clear`"
          @click.stop="clearAll"
        >
          <YIcon color="#9E9E9E" name="cross-large" :height="16" :width="16" />
        </span>
      </template>
      <template v-else>
        <span class="tags-select__placeholder">Не выбран</span>
      </template>
    </button>

    <!-- Dropdown -->
    <Teleport to="body" :disabled="!props.fixedDropdown">
      <div
        v-if="state.isOpen"
        class="tags-select__dropdown"
        :data-testid="`${props.dataTestid}-Dropdown`"
        :style="props.fixedDropdown ? fixedStyle : undefined"
      >
        <ul class="tags-select__list">
          <li
            v-for="tag in displayOptions"
            :key="tag.value"
            class="tags-select__item"
            :class="{
              'tags-select__item--active': modelValue.includes(tag.value)
            }"
            :data-testid="`${props.dataTestid}-Option-${tag.value}`"
            @click.stop="toggleTag(tag.value)"
          >
            <YBadges
              v-if="props.semanticColors"
              class="tags-select__tag-badge"
              disabled
              :text="tag.label"
              :type="getTaskTagBadgeType(tag.color)"
            />
            <span
              v-else
              class="tags-select__tag-badge"
              :style="{ color: tag.color, backgroundColor: tag.bg }"
            >
              {{ tag.label }}
            </span>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted, onUnmounted, nextTick } from 'vue';
import { Badges as YBadges } from '@pksep/yui';
import { closeTaskFieldPopovers } from './utils/task-field-popovers';
import { getTaskTagBadgeType } from './utils/tag-colors';
import type { ITaskTagsSelectProps } from './interface/task-tags-select';
import type { TagOption } from './interface/task-card';

export type { TagOption } from './interface/task-card';

const props = withDefaults(defineProps<ITaskTagsSelectProps>(), {
  modelValue: () => [],
  options: () => [],
  semanticColors: false,
  fixedDropdown: false,
  dataTestid: 'TagsSelect',
  single: false,
  disallowNull: false,
  disabled: false,
  externalPicker: false,
  allowPick: true,
  allowRemove: true
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
  (e: 'pick'): void;
}>();

const wrapperRef = ref<HTMLElement | null>(null);
const miniOptionsAnchorRef = ref<HTMLElement | null>(null);
const miniOptionsRef = ref<HTMLElement | null>(null);
const state = reactive({
  isOpen: false,
  isMiniOptionsOpen: false,
  miniOptionsTop: 0,
  miniOptionsLeft: 0
});

/** Сохраняет определения тегов задач и прежний вид остальных потребителей. */
const displayOptions = computed<TagOption[]>(() =>
  props.options.map((tag): TagOption => {
    // Цвет задач передаётся в штатный тип YBadges без изменения исходных данных.
    if (props.semanticColors) return tag;

    return tag.label.trim().toLowerCase() === 'design'
      ? { ...tag, color: 'var(--tag-pink-text)', bg: 'var(--tag-pink-bg)' }
      : tag;
  })
);

const selectedTags = computed(() =>
  displayOptions.value.filter(t => props.modelValue.includes(t.value))
);

/** Открывает штатное окно тегов, сохраняя ограничение редактирования. */
const toggle = (): void => {
  if (props.externalPicker) {
    if (!props.disabled && props.allowPick) emit('pick');

    return;
  }
  if (props.disabled) return;

  closeFixedMiniOptions();
  if (!state.isOpen) {
    closeTaskFieldPopovers();
  }
  state.isOpen = !state.isOpen;
  if (state.isOpen && props.fixedDropdown) {
    nextTick(() => updateFixedPos());
  }
};

const fixedPos = reactive({ top: '0px', left: '0px' });
const fixedStyle = computed(() => ({
  position: 'fixed' as const,
  top: fixedPos.top,
  left: fixedPos.left,
  right: 'auto',
  zIndex: 9999
}));
const fixedMiniOptionsStyle = computed(() => ({
  top: `${state.miniOptionsTop}px`,
  left: `${state.miniOptionsLeft}px`
}));
const updateFixedPos = () => {
  if (!wrapperRef.value) return;
  const rect = wrapperRef.value.getBoundingClientRect();
  fixedPos.top = `${rect.bottom + 5}px`;
  fixedPos.left = `${rect.left}px`;
};

const FIXED_MINI_OPTIONS_CLOSE_DELAY_MS = 120;
let fixedMiniOptionsCloseTimer: ReturnType<typeof setTimeout> | null = null;
let hasFixedMiniOptionsViewportListeners = false;

const updateFixedMiniOptionsPosition = () => {
  if (!miniOptionsAnchorRef.value || !miniOptionsRef.value) return;

  const viewportGap = 10;
  const overlayGap = 5;
  const anchorRect = miniOptionsAnchorRef.value.getBoundingClientRect();
  const overlayRect = miniOptionsRef.value.getBoundingClientRect();
  const preferredLeft = anchorRect.right - overlayRect.width;
  const maxLeft = Math.max(
    viewportGap,
    window.innerWidth - overlayRect.width - viewportGap
  );

  state.miniOptionsLeft = Math.min(
    Math.max(viewportGap, preferredLeft),
    maxLeft
  );

  const preferredTop = anchorRect.bottom;
  state.miniOptionsTop =
    preferredTop + overlayRect.height <= window.innerHeight - viewportGap
      ? preferredTop
      : Math.max(viewportGap, anchorRect.top - overlayRect.height - overlayGap);
};

const handleFixedMiniOptionsViewportChange = () => {
  if (state.isMiniOptionsOpen) {
    updateFixedMiniOptionsPosition();
  }
};

const addFixedMiniOptionsViewportListeners = () => {
  if (hasFixedMiniOptionsViewportListeners) return;

  window.addEventListener('resize', handleFixedMiniOptionsViewportChange);
  window.addEventListener('scroll', handleFixedMiniOptionsViewportChange, true);
  hasFixedMiniOptionsViewportListeners = true;
};

const removeFixedMiniOptionsViewportListeners = () => {
  if (!hasFixedMiniOptionsViewportListeners) return;

  window.removeEventListener('resize', handleFixedMiniOptionsViewportChange);
  window.removeEventListener(
    'scroll',
    handleFixedMiniOptionsViewportChange,
    true
  );
  hasFixedMiniOptionsViewportListeners = false;
};

const cancelFixedMiniOptionsClose = () => {
  if (!fixedMiniOptionsCloseTimer) return;

  clearTimeout(fixedMiniOptionsCloseTimer);
  fixedMiniOptionsCloseTimer = null;
};

const closeFixedMiniOptions = () => {
  cancelFixedMiniOptionsClose();
  state.isMiniOptionsOpen = false;
  removeFixedMiniOptionsViewportListeners();
};

const showFixedMiniOptions = () => {
  if (!props.fixedDropdown) return;

  cancelFixedMiniOptionsClose();
  state.isMiniOptionsOpen = true;
  addFixedMiniOptionsViewportListeners();
  nextTick(updateFixedMiniOptionsPosition);
};

const scheduleFixedMiniOptionsClose = () => {
  if (!props.fixedDropdown) return;

  cancelFixedMiniOptionsClose();
  fixedMiniOptionsCloseTimer = setTimeout(
    closeFixedMiniOptions,
    FIXED_MINI_OPTIONS_CLOSE_DELAY_MS
  );
};

/** Режим стадии заменяет единственное значение; обычные теги остаются множественными. */
const toggleTag = (value: string): void => {
  if (props.disabled) return;
  if (props.modelValue.includes(value) && !props.allowRemove) return;

  if (props.single) {
    // Обязательная стадия не очищается повторным выбором или крестиком.
    const selected = props.modelValue.includes(value);

    if (!selected || !props.disallowNull) {
      emit('update:modelValue', selected ? [] : [value]);
    }

    state.isOpen = false;

    return;
  }

  const current = [...props.modelValue];
  const idx = current.indexOf(value);
  if (idx >= 0) {
    current.splice(idx, 1);
    if (current.length <= 1) closeFixedMiniOptions();
  } else current.push(value);
  emit('update:modelValue', current);
};

/** Очистка доступна только обычным тегам, допускающим пустой выбор. */
const clearAll = (): void => {
  if (props.disabled || props.disallowNull || !props.allowRemove) return;

  closeFixedMiniOptions();
  emit('update:modelValue', []);
};

const handleClickOutside = (e: MouseEvent) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    state.isOpen = false;
  }
};

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  closeFixedMiniOptions();
});
</script>

<style scoped>
.tags-select {
  position: relative;
  margin-left: auto;
  width: fit-content;
}

.tags-select__trigger {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-overlay, #fff);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tags-select__trigger:hover,
.tags-select__trigger--active {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}

.tags-select__placeholder {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
}

.tags-select__badge {
  white-space: nowrap;
}

span.tags-select__badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
}

.tags-select__count-wrap {
  position: relative;
  cursor: default;
}

.tags-select__count {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-grey, #9e9e9e);
}

.tags-select__mini-options {
  display: none;
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10000;
  padding-top: 5px;
}

.tags-select__mini-options--fixed {
  position: fixed;
  right: auto;
  display: flex;
  max-width: min(230px, calc(100vw - 20px));
  max-height: min(180px, calc(100vh - 20px));
  font-family: var(--font-family);
}

.tags-select__mini-options::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
}

.tags-select__mini-options-inner {
  background-color: var(--surface-overlay, #fff);
  border-radius: 5px;
  box-shadow: 0 4px 9.8px 0 rgba(0, 0, 0, 0.11);
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: flex-start;
  cursor: default;
}

.tags-select__mini-options--fixed .tags-select__mini-options-inner {
  max-width: 100%;
  max-height: 100%;
  box-sizing: border-box;
  overflow: auto;
}

.tags-select__count-wrap:hover .tags-select__mini-options {
  display: flex;
}

.tags-select__mini-item {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border-radius: 5px;
  background-color: var(--table-surface-hover, #eef4ff);
}

.tags-select__mini-options--fixed .tags-select__mini-item {
  max-width: 100%;
  box-sizing: border-box;
}

.tags-select__mini-options--fixed .tags-select__tag-badge {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tags-select__mini-options--fixed :deep(.tags-select__tag-badge .badges-text) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tags-select__mini-remove {
  --width: 10px;
  width: var(--width);
  height: var(--width);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0;
  transition: all 0.2s ease;
}

.tags-select__mini-remove:hover {
  color: var(--text-brand, #3b82f6);
}

.tags-select__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s ease;
}

.tags-select__clear:hover {
  background: rgba(0, 0, 0, 0.08);
}

/* Dropdown */
</style>

<!-- Unscoped для работы через Teleport -->
<style>
.tags-select__dropdown {
  position: absolute;
  top: calc(100% + 5px);
  right: 0;
  z-index: 9999;
  background: var(--surface-overlay, #fff);
  border-radius: 10px;
  box-shadow: 0 4px 9.8px 0 rgba(0, 0, 0, 0.08);
  padding: 8px;
  min-width: 160px;
  font-family: var(--font-family);
}

.tags-select__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tags-select__item {
  padding: 4px 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.tags-select__item:hover {
  background: var(--action-secondary-hover-bg);
}

.tags-select__item--active {
  background: var(--table-surface-hover, #eef4ff);
}

.tags-select__item--active:hover {
  background: var(--action-secondary-pressed-bg);
}

.tags-select__tag-badge {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

span.tags-select__tag-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
}
</style>

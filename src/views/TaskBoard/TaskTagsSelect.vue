<template>
  <div ref="wrapperRef" class="tags-select">
    <!-- Trigger -->
    <button
      class="tags-select__trigger"
      :class="{ 'tags-select__trigger--active': state.isOpen }"
      :data-testid="`${props.dataTestid}-Trigger`"
      @click="toggle"
    >
      <template v-if="selectedTags.length">
        <span
          class="tags-select__badge"
          :style="{
            color: selectedTags[0].color,
            backgroundColor: selectedTags[0].bg
          }"
        >
          {{ selectedTags[0].label }}
        </span>
        <span v-if="selectedTags.length > 1" class="tags-select__count-wrap">
          <span class="tags-select__count">+{{ selectedTags.length - 1 }}</span>
          <div class="tags-select__mini-options">
            <div class="tags-select__mini-options-inner">
              <div
                v-for="tag in selectedTags.slice(1)"
                :key="tag.value"
                class="tags-select__mini-item"
              >
                <span
                  class="tags-select__tag-badge"
                  :style="{ color: tag.color, backgroundColor: tag.bg }"
                >
                  {{ tag.label }}
                </span>
                <span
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
        </span>
        <span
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
            v-for="tag in options"
            :key="tag.value"
            class="tags-select__item"
            :class="{
              'tags-select__item--active': modelValue.includes(tag.value)
            }"
            :data-testid="`${props.dataTestid}-Option-${tag.value}`"
            @click.stop="toggleTag(tag.value)"
          >
            <span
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

export interface TagOption {
  value: string;
  label: string;
  color: string;
  bg: string;
}

interface IProps {
  modelValue?: string[];
  options?: TagOption[];
  fixedDropdown?: boolean;
  dataTestid?: string;
}

const props = withDefaults(defineProps<IProps>(), {
  modelValue: () => [],
  options: () => [],
  fixedDropdown: false,
  dataTestid: 'TagsSelect'
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
}>();

const wrapperRef = ref<HTMLElement | null>(null);
const state = reactive({ isOpen: false });

const selectedTags = computed(() =>
  props.options.filter(t => props.modelValue.includes(t.value))
);

const toggle = () => {
  if (!state.isOpen) {
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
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
const updateFixedPos = () => {
  if (!wrapperRef.value) return;
  const rect = wrapperRef.value.getBoundingClientRect();
  fixedPos.top = `${rect.bottom + 5}px`;
  fixedPos.left = `${rect.left}px`;
};

const toggleTag = (value: string) => {
  const current = [...props.modelValue];
  const idx = current.indexOf(value);
  if (idx >= 0) current.splice(idx, 1);
  else current.push(value);
  emit('update:modelValue', current);
};

const clearAll = () => {
  emit('update:modelValue', []);
};

const handleClickOutside = (e: MouseEvent) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    state.isOpen = false;
  }
};

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));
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
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  white-space: nowrap;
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

.tags-select__mini-remove {
  --width: 10px;
  width: var(--width);
  height: var(--width);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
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
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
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
  background: var(--background-light-color, #f5f5f5);
}

.tags-select__item--active {
  background: var(--table-surface-hover, #eef4ff);
}

.tags-select__tag-badge {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  white-space: nowrap;
}
</style>

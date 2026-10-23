<template>
  <YDropdown
    v-if="options.length > 1"
    :key="dropdownKey"
    :default-option="options[0]"
    :options="options"
    @change="selectWidget"
  />
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { Dropdown as YDropdown } from '@pksep/yui';
import type { WidgetDashboardProps } from './interface/widgets';

const props = defineProps<WidgetDashboardProps>();
const emit = defineEmits<{ (event: 'add', id: string): void }>();
const dropdownKey = ref(0);
const options = computed(() => [
  'Добавить график',
  ...props.widgets
    .filter(widget => !props.layout.some(item => item.i === widget.id))
    .map(widget => widget.label)
]);

/** Возвращает выбор в исходное состояние после добавления, как в SmartPress. */
function selectWidget(label: string): void {
  if (label === 'Добавить график') return;
  const widget = props.widgets.find(widget => widget.label === label);
  if (!widget) return;
  emit('add', widget.id);
  dropdownKey.value++;
}
</script>

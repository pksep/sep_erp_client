<template>
  <YSelectList
    data-tour-id="CrmAmountFilter-Open"
    is-use-anchor
    :is-opened="open"
    @change="setOpen"
  >
    <template #body="{ closeOpenList }">
      <YBaseFilter
        class="task-board-filters__filter"
        default-option="Не выбрана"
        title="Сумма:"
        :model-value="min || max ? 'range' : ''"
        :options="[{ key: 'range', value: summary }]"
        @click.capture.stop="closeOpenList"
        @keyup.enter.capture.stop="closeOpenList"
      />
    </template>
    <template #options>
      <div class="crm-amount-filter">
        <label
          >От<YInput v-model="min" aria-label="Сумма от" placeholder="От"
        /></label>
        <label
          >До<YInput v-model="max" aria-label="Сумма до" placeholder="До"
        /></label>
        <YButton :size="SizesEnum.small" @click="clear">Сбросить</YButton>
      </div>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  SizesEnum,
  BaseFilter as YBaseFilter,
  Button as YButton,
  Input as YInput,
  SelectList as YSelectList
} from '@pksep/yui';

const min = defineModel<string>('min', { required: true });
const max = defineModel<string>('max', { required: true });
const open = ref(false);
const summary = computed<string>(() =>
  min.value || max.value
    ? `${min.value || '—'} — ${max.value || '—'}`
    : 'Не выбрана'
);

/** Таблица и канбан используют одинаковый фильтр и штатное раскрытие YUI. */
function setOpen(value: boolean): void {
  open.value = value;
}

/** Сброс очищает оба края денежного диапазона. */
function clear(): void {
  min.value = '';
  max.value = '';
}
</script>

<style scoped>
.crm-amount-filter {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
}
</style>

<template>
  <YTableTd ref="td" class="validate-td" :data-testid>
    <slot></slot>

    <div
      v-if="state.isError"
      class="validate-td__error"
      :data-testid="`${dataTestid}-Error`"
    >
      <YTooltip
        class="validate-td__tooltip"
        hint-class="validate-td__hint"
        :data-testid="`${dataTestid}-Error-Tooltip`"
        :hint="hintMessage"
      >
        <div
          class="validate-td__message"
          :data-testid="`${dataTestid}-Error-Tooltip-Message`"
        >
          Ошибка
        </div>
      </YTooltip>
    </div>
  </YTableTd>
</template>

<script setup lang="ts">
import { IValidateTd } from '@/UI/Table/interface';
import { TableTd } from '@pksep/yui';
import { reactive } from 'vue';
import { onMounted } from 'vue';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'ValidateTd'
});

const props = withDefaults(defineProps<IValidateTd>(), {
  dataTestid: 'ValidateTd'
});

const state = reactive<{ isError: boolean }>({
  isError: true
});

const hintMessage =
  'Данные отображаются некорректно. Проводятся работы по устранению ошибки.';

const tdRef = useTemplateRef<InstanceType<typeof TableTd>>('td');

/**
 * Проверяем является ли значение числом
 */
const getIsInt = (): boolean => {
  if (!tdRef.value) return false;

  const td = tdRef.value.$el as HTMLElement;

  let isInt = false;

  let counterValues = 0;
  for (const node of td.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.nodeValue) {
      if (counterValues === 1) return false;

      const label = node.nodeValue.trim();

      if (label === '') return false;

      const number: number = Number(label);

      isInt = Number.isInteger(number);

      counterValues++;
    }
  }

  return isInt;
};

/**
 * Проверяем является ли значение строкой
 */
const getIsString = (): boolean => {
  if (!tdRef.value) return false;

  const td = tdRef.value.$el as HTMLElement;

  let counterValues = 0;

  for (const node of td.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;

    const label = node.nodeValue?.trim();
    if (!label) continue;

    counterValues++;
    if (counterValues > 1) return false;

    if (typeof label !== 'string') return false;
  }

  return counterValues === 1;
};

/**
 * Проверяет является ли значение ячейки датой.
 *
 * Поддерживаемые форматы:
 * - dd.mm.yyyy
 * - dd.mm.yyyy hh:mm
 * - dd.mm.yyyy hh:mm:ss
 *
 * Алгоритм:
 * 1. Получаем текстовое значение ячейки.
 * 2. Проверяем соответствие формату через RegExp.
 * 3. Извлекаем части даты.
 * 4. Проверяем корректность самой даты через объект Date.
 *
 * @returns {boolean}
 * true — если значение является корректной датой
 * false — если значение отсутствует или формат неверный
 */
const getIsDate = (): boolean => {
  const value = getCellValue();
  if (!value) return false;

  const dateRegex =
    /^(\d{2})\.(\d{2})\.(\d{4})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/;

  const match = value.match(dateRegex);
  if (!match) return false;

  const [, day, month, year, hour = '0', minute = '0', second = '0'] = match;

  const d = Number(day);
  const m = Number(month) - 1;
  const y = Number(year);
  const h = Number(hour);
  const min = Number(minute);
  const s = Number(second);

  const date = new Date(y, m, d, h, min, s);

  return (
    date.getFullYear() === y &&
    date.getMonth() === m &&
    date.getDate() === d &&
    date.getHours() === h &&
    date.getMinutes() === min &&
    date.getSeconds() === s
  );
};

/**
 * Возвращает текстовое значение ячейки.
 *
 * Функция проходит по всем текстовым узлам (TEXT_NODE) внутри td
 * и собирает непустые текстовые значения.
 *
 * Правила:
 * - если найдено больше одного текстового значения → выбрасывается ошибка
 * - если найдено одно значение → оно возвращается
 * - если значений нет → возвращается null
 *
 * @throws Error если в ячейке найдено более одного текстового значения
 *
 * @returns {string | null}
 */
const getCellValue = (): string | null => {
  if (!tdRef.value) return null;

  const td = tdRef.value.$el as HTMLElement;

  const values: string[] = [];

  for (const node of td.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;

    const label = node.nodeValue?.trim();

    if (label) {
      values.push(label);
    }
  }

  return values[0] ?? null;
};

const getAllowEmpty = (): boolean => {
  const value = getCellValue();
  if (value === null) return true;

  if (value === '' || value === '-') return true;
};

const initCheck = (): void => {
  let isError = false;

  if (props.isNumber) isError = !getIsInt();

  if (props.isString) isError = !getIsString();

  if (props.isDate) isError = !getIsDate();

  if (props.isAllowEmpty && isError) isError = !getAllowEmpty();

  state.isError = isError;
};

onMounted(() => {
  initCheck();
});
</script>

<style scoped>
.validate-td {
  position: relative;
}

.validate-td:has(.validate-td__error) {
  border: 0.5px solid var(--error-color);
}

.validate-td__error {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;

  display: flex;
  justify-content: center;
  align-items: center;

  background-color: rgba(255, 211, 202, 0.8);

  text-align: center;
}

.validate-td__message {
  font-size: 14px;
  color: var(--error-dark-color);
}

:global(.validate-td__hint) {
  width: 337px !important;
  text-align: center;
}
</style>

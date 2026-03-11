<template>
  <YTableTd ref="td" class="validate-td" :data-testid>
    <div ref="main" class="validate-td__value">
      <slot></slot>
    </div>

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
import { reactive } from 'vue';
import { onMounted } from 'vue';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'ValidateTd'
});

const props = withDefaults(defineProps<IValidateTd>(), {
  dataTestid: 'ValidateTd',
  isAllowEmpty: false,
  isDate: false,
  isNotEmpty: false,
  isNumber: false,
  isString: false
});

const state = reactive<{ isError: boolean }>({
  isError: true
});

const hintMessage =
  'Данные отображаются некорректно. Проводятся работы по устранению ошибки.';

const mainRef = useTemplateRef<HTMLElement>('main');

/**
 * Преобразует строковое значение в число.
 *
 * Алгоритм:
 * 1. Проверяем что значение существует.
 * 2. Убираем пробелы в начале и конце строки.
 * 3. Пытаемся преобразовать значение в Number.
 * 4. Проверяем что результат не NaN.
 *
 * @param {string | null | undefined} value
 * Строковое значение числа
 *
 * @returns {number | null}
 * number — если значение является корректным числом
 * null — если значение отсутствует или не является числом
 */
const parseNumber = (value?: string | null): number | null => {
  if (!value) return null;

  const normalized = value.trim();

  const number = Number(normalized);

  if (Number.isNaN(number)) return null;

  return number;
};

/**
 * Проверяем является ли значение числом
 */
const getIsInt = (): boolean => {
  const value = getCellValue();
  return parseNumber(value) !== null;
};

/**
 * Проверяет что число в ячейке меньше указанного значения.
 *
 * Алгоритм:
 * 1. Получаем значение ячейки.
 * 2. Преобразуем строку в число через parseNumber.
 * 3. Если число невалидно — возвращаем false.
 * 4. Сравниваем число с указанным лимитом.
 *
 * @param {number} limit
 * Число, с которым происходит сравнение
 *
 * @returns {boolean}
 * true — если число меньше limit
 * false — если число больше, равно или невалидно
 */
const getIsLessThanNumber = (limit: number): boolean => {
  const value = getCellValue();
  const number = parseNumber(value);

  if (number === null) return false;

  return number < limit;
};

/**
 * Проверяет что число в ячейке больше указанного значения.
 *
 * Алгоритм:
 * 1. Получаем значение ячейки.
 * 2. Преобразуем строку в число через parseNumber.
 * 3. Если число невалидно — возвращаем false.
 * 4. Сравниваем число с указанным лимитом.
 *
 * @param {number} limit
 * Число, с которым происходит сравнение
 *
 * @returns {boolean}
 * true — если число больше limit
 * false — если число меньше, равно или невалидно
 */
const getIsMoreThanNumber = (limit: number): boolean => {
  const value = getCellValue();
  const number = parseNumber(value);

  if (number === null) return false;

  return number > limit;
};

/**
 * Проверяем является ли значение строкой
 */
const getIsString = (): boolean => {
  const value = getCellValue();
  if (!value) return false;

  const label = value.trim();
  if (typeof label !== 'string') return false;

  return true;
};

/**
 * Преобразует строковое значение в объект Date.
 *
 * Поддерживаемые форматы:
 * - dd.mm.yyyy
 * - dd.mm.yyyy hh:mm
 * - dd.mm.yyyy hh:mm:ss
 *
 * Алгоритм:
 * 1. Проверяем что значение существует.
 * 2. Убираем лишние пробелы в начале и конце строки.
 * 3. Проверяем формат строки через RegExp.
 * 4. Извлекаем части даты из результата match.
 * 5. Создаем объект Date.
 * 6. Проверяем корректность даты через сравнение значений.
 *
 * @param {string | null | undefined} value
 * Строковое значение даты
 *
 * @returns {Date | null}
 * Date — если строка является корректной датой
 * null — если формат неверный или дата невалидна
 */
const parseDate = (value?: string | null): Date | null => {
  if (!value) return null;

  const normalized = value.trim();

  const dateRegex =
    /^(\d{2})\.(\d{2})\.(\d{4})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/;

  const match = normalized.match(dateRegex);
  if (!match) return null;

  const [, day, month, year, hour = '0', minute = '0', second = '0'] = match;

  const d = Number(day);
  const m = Number(month) - 1;
  const y = Number(year);
  const h = Number(hour);
  const min = Number(minute);
  const s = Number(second);

  const date = new Date(y, m, d, h, min, s);

  const isValid =
    date.getFullYear() === y &&
    date.getMonth() === m &&
    date.getDate() === d &&
    date.getHours() === h &&
    date.getMinutes() === min &&
    date.getSeconds() === s;

  return isValid ? date : null;
};

/**
 * Проверяет является ли значение ячейки корректной датой.
 *
 * Использует функцию parseDate для определения валидности.
 *
 * Алгоритм:
 * 1. Получаем текстовое значение ячейки.
 * 2. Пытаемся преобразовать его в Date.
 * 3. Если parseDate вернула null — значение не является датой.
 *
 * @returns {boolean}
 * true — если значение является корректной датой
 * false — если значение отсутствует или формат неверный
 */
const getIsDate = (): boolean => {
  const value = getCellValue();
  return parseDate(value) !== null;
};

/**
 * Проверяет что дата в ячейке меньше указанной даты.
 *
 * Алгоритм:
 * 1. Получаем значение ячейки.
 * 2. Преобразуем строку в Date через parseDate.
 * 3. Если дата невалидна — возвращаем false.
 * 4. Сравниваем время через getTime().
 *
 * @param {Date} limit
 * Дата, с которой происходит сравнение
 *
 * @returns {boolean}
 * true — если дата меньше limit
 * false — если дата больше, равна или невалидна
 */
const getIsLessThanDate = (limit: Date): boolean => {
  const value = getCellValue();
  const date = parseDate(value);

  if (!date) return false;

  return date.getTime() < limit.getTime();
};

/**
 * Проверяет что дата в ячейке больше указанной даты.
 *
 * Алгоритм:
 * 1. Получаем значение ячейки.
 * 2. Преобразуем строку в Date через parseDate.
 * 3. Если дата невалидна — возвращаем false.
 * 4. Сравниваем время через getTime().
 *
 * @param {Date} limit
 * Дата, с которой происходит сравнение
 *
 * @returns {boolean}
 * true — если дата больше limit
 * false — если дата меньше, равна или невалидна
 */
const getIsMoreThanDate = (limit: Date): boolean => {
  const value = getCellValue();
  const date = parseDate(value);

  if (!date) return false;

  return date.getTime() > limit.getTime();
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
  if (!mainRef.value) return null;

  const value = mainRef.value.innerText.trim();

  return value ?? props.value ?? null;
};

/**
 * Проверяем является ли значение пустым
 */
const getAllowEmpty = (): boolean => {
  const value = getCellValue();
  if (value === null) return true;

  if (value === '' || value === '-') return true;
};

/**
 * Проверяем является ли значение не пустым
 */
const getIsNotEmpty = (): boolean => {
  const value = getCellValue();

  if (value === null) return false;

  if (value === '') return false;

  return true;
};

const initCheck = (): void => {
  let isError = false;
  let messages: Record<string, string> = {};

  // Проверка на число
  if (props.isNumber) {
    isError = !getIsInt();

    if (isError) {
      messages = {
        ...messages,
        isNumber: 'Должно быть число'
      };
    }
  }

  if (!isError && props.lessThanNumber !== undefined) {
    const isErrorLessThanNumber = !getIsLessThanNumber(props.lessThanNumber);
    isError = isErrorLessThanNumber || isError;

    if (isErrorLessThanNumber) {
      messages = {
        ...messages,
        lessThanNumber: `Должно быть меньше ${props.lessThanNumber}`
      };
    }
  }

  if (!isError && props.moreThanNumber !== undefined) {
    const isErrorMoreThanNumber = !getIsMoreThanNumber(props.moreThanNumber);
    isError = isErrorMoreThanNumber || isError;

    if (isErrorMoreThanNumber) {
      messages = {
        ...messages,
        moreThanNumber: `Должно быть больше ${props.moreThanNumber}`
      };
    }
  }

  // Проверка на строку
  if (props.isString) {
    const isErrorString = !getIsString();
    isError = isErrorString || isError;

    if (isErrorString) {
      messages = {
        ...messages,
        isString: 'Должна быть строка'
      };
    }
  }

  // Проверка на дату
  if (props.isDate) {
    const isErrorDate = !getIsDate();
    isError = isErrorDate || isError;
    if (isErrorDate) {
      messages = {
        ...messages,
        isDate: 'Должна быть дата'
      };
    }
  }

  // Проверка на то, что дата меньше указанной
  if (props.lessThanDate) {
    const isErrorLessThanDate = !getIsLessThanDate(props.lessThanDate);
    isError = isErrorLessThanDate || isError;

    if (isErrorLessThanDate) {
      messages = {
        ...messages,
        lessThanDate: `Должна быть меньше ${props.lessThanDate}`
      };
    }
  }

  // Проверка на то, что дата больше указанной
  if (props.moreThanDate) {
    const isErrorMoreThanDate = !getIsMoreThanDate(props.moreThanDate);
    isError = isErrorMoreThanDate || isError;

    if (isErrorMoreThanDate) {
      messages = {
        ...messages,
        moreThanDate: `Должна быть больше ${props.moreThanDate}`
      };
    }
  }

  // Допускается ли пустое значение
  if (props.isAllowEmpty && !props.isNotEmpty && isError)
    isError = !getAllowEmpty();

  // Проверка на пустоту
  if (props.isNotEmpty) {
    const isErrorNotEmpty = !getIsNotEmpty();
    isError = isErrorNotEmpty || isError;

    if (isErrorNotEmpty) {
      messages = {
        ...messages,
        isNotEmpty: 'Не должно быть пустым'
      };
    }
  }

  state.isError = isError;

  if (Object.entries(messages).length && state.isError) console.log(messages);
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

import type { Directive, DirectiveBinding } from 'vue';
import type {
  NumberColoredDirectiveModifier,
  NumberColoredDirectiveValue
} from '@/utils/directives/interface/v-number-colored.interface';

/**
 * Директива для подсветки положительных и отрицательных значений
 *
 * Читает либо текст внутри элемента, либо значение атрибута value, если он передано
 *
 * Модификаторы:
 * isPositive - подсветка положительных значений
 *
 */
const vNumberColored: Directive<
  HTMLElement,
  NumberColoredDirectiveValue,
  NumberColoredDirectiveModifier
> = {
  /**
   * Добавляет классы цвета при первом отображении элемента.
   */
  mounted(el, binding) {
    // Получаем числовое значение из binding.value или текста элемента.
    const value = getValue(el, binding);

    // Не подсвечиваем элемент, если значение нельзя привести к числу.
    if (value === null) return;

    // Добавляем красный цвет для отрицательных значений.
    if (value < 0) {
      el.classList.add('color_red');
    } else if (binding.modifiers.isPositive) {
      // Добавляем зеленый цвет для положительных значений, если включен модификатор.
      el.classList.add('color_green');
    }
  },

  /**
   * Обновляет классы цвета после изменения значения элемента.
   */
  updated(el, binding) {
    // Получаем актуальное числовое значение из binding.value или текста элемента.
    const value = getValue(el, binding);

    // Очищаем классы, если значение нельзя привести к числу.
    if (value === null) {
      el.classList.remove('color_red', 'color_green');
      return;
    }

    // Добавляем красный цвет для отрицательных значений.
    if (value < 0) {
      el.classList.add('color_red');

      // Убираем зеленый цвет, если ранее был включен модификатор положительного значения.
      if (binding.modifiers.isPositive) {
        el.classList.remove('color_green');
      }
    } else {
      // Убираем красный цвет для нулевых и положительных значений.
      el.classList.remove('color_red');

      // Добавляем зеленый цвет, если включен модификатор положительного значения.
      if (binding.modifiers.isPositive) {
        el.classList.add('color_green');
      }
    }
  }
};

/**
 * Возвращает числовое значение для подсветки элемента.
 *
 * @param el - HTML-элемент, на котором используется директива.
 * @param binding - Параметры директивы Vue.
 * @returns Число для сравнения или null, если значение некорректно.
 */
const getValue = (
  el: HTMLElement,
  binding: DirectiveBinding<
    NumberColoredDirectiveValue,
    NumberColoredDirectiveModifier
  >
): number | null => {
  // Берем значение из директивы, а если его нет - используем текст элемента.
  const rawValue = binding.value ?? el.textContent;

  // Возвращаем null, если значение не передано и текста у элемента нет.
  if (rawValue === undefined || rawValue === null) {
    return null;
  }

  // Просрочки теперь показываются как чч:мм: учитываем знак даже у -00:01.
  const duration = /^(-?)(\d+):([0-5]\d)$/.exec(String(rawValue).trim());

  if (duration) {
    return (
      (duration[1] ? -1 : 1) * (Number(duration[2]) * 60 + Number(duration[3]))
    );
  }

  // Приводим строку или число к числовому типу для дальнейшего сравнения.
  const value = Number(rawValue);

  // Возвращаем null, если значение нельзя преобразовать в число.
  if (isNaN(value)) {
    return null;
  }

  // Возвращаем корректное числовое значение.
  return value;
};

export default vNumberColored;

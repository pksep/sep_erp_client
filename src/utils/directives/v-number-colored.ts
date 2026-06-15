import { Directive, DirectiveBinding } from 'vue';

/**
 * Директива для подсветки положительных и отрицательных значений
 *
 * Читает либо текст внутри элемента, либо значение атрибута value, если он передано
 *
 * Модификаторы:
 * isPositive - подсветка положительных значений
 */
const vNumberColored: Directive = {
  mounted(el, binding) {
    if (!el) return;

    const value = getValue(el, binding);

    if (value < 0) {
      el.classList.add('color_red');
    } else if (binding.modifiers.isPositive) {
      el.classList.add('color_green');
    }
  },

  updated(el, binding) {
    if (!el) return;

    const value = getValue(el, binding);

    if (value < 0) {
      el.classList.add('color_red');

      if (binding.modifiers.isPositive) {
        el.classList.remove('color_green');
      }
    } else {
      el.classList.remove('color_red');

      if (binding.modifiers.isPositive) {
        el.classList.add('color_green');
      }
    }
  }
};

const getValue = (el: any, binding: DirectiveBinding): number | null => {
  const htmlel: HTMLElement = el;
  let value = binding.value || htmlel.textContent;

  if (value === undefined || value === null) {
    return null;
  }

  value = Number(value);

  if (isNaN(value)) {
    return null;
  }

  return value;
};

export default vNumberColored;

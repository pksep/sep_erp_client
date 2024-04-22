import { ref } from 'vue';

/**
 * Скрывает Th по переданным html Ids
 * @param {*} arrHideIds
 * @returns
 */
export function usePrintTable(arrHideIds = []) {
  const hide_ths_print = ref(arrHideIds);

  const showOrHiddenTh = id => {
    for (const item of hide_ths_print.value) {
      if (item === id) return false;
    }
    return true;
  };

  const thToggleShow = id => {
    let find = false;
    for (const inx in hide_ths_print.value) {
      if (hide_ths_print.value[inx] === id) {
        find = true;
        // Удаляем из массива
        hide_ths_print.value.splice(inx, 1);
        break;
      }
    }
    if (!find) hide_ths_print.value.push(id);
  };

  return { hide_ths_print, showOrHiddenTh, thToggleShow };
}

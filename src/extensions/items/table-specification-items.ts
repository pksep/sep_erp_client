import { buildSpecificationGroups } from '@pksep/zod-shared';
import type { specificationItemsType } from '@/extensions/interface/interface';

/** Экран и Excel используют одинаковые группы, порядок и множитель количества. */
export const useSpecificationItems = buildSpecificationGroups;

/** Считает количество строк перед каждым разделом спецификации. */
export const getSpecificationRowOffsets = (
  groups: readonly specificationItemsType[]
): number[] => {
  let rowCount = 0;

  return groups.map(({ entities }): number => {
    // Учитываем строки текущего раздела только для следующих разделов.
    const offset = rowCount;
    rowCount += entities?.length ?? 0;

    return offset;
  });
};

import { IParentItems } from '@/UI/interfaces/parent-filter';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import { EntityTypes } from '@pksep/zod-shared';

/**
 * Возвращает массив сущностей для фильтра ParentFilter
 * @param initialParentIds
 * @returns
 */
const getInitialByParents = (value: string) => {
  const initialParentIds: IParentItems[] = parseInitialParentIds(value);
  const result = {
    productIds: [] as number[],
    cbedIds: [] as number[],
    detalIds: [] as number[]
  };
  for (const item of initialParentIds) {
    switch (item.type) {
      case EntityTypes.cbed:
        result.cbedIds.push(item.id);
        break;
      case EntityTypes.product:
        result.productIds.push(item.id);
        break;
      case EntityTypes.detal:
        result.detalIds.push(item.id);
        break;
    }
  }
  return result;
};

export default getInitialByParents;

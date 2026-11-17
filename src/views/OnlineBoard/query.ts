import type { IParentItems } from '@/UI/interfaces/parent-filter';
import type { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import {
  AssembleIzdEnum,
  EntityTypes,
  StockOrderType
} from '@pksep/zod-shared';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';

import type {
  IOnlineBoardQueryProps,
  TQueryValue,
  IOnlineBoardQueryOptions
} from './interface/query';

/**
 * Приводит query параметр к массиву строк.
 * Vue Router может вернуть как одиночное значение, так и массив.
 */
const toStringArray = (value?: TQueryValue): string[] => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

/**
 * Конвертирует query параметр в массив чисел, отбрасывая некорректные значения.
 */
const toNumberArray = (value?: TQueryValue): number[] => {
  return toStringArray(value)
    .map(item => Number(item))
    .filter(item => !Number.isNaN(item));
};

/**
 * Разбирает query параметры в строго типизированный фильтр онлайн-табло.
 */
export const parseOnlineBoardFilters = (
  query: IOnlineBoardQueryProps
): Partial<IFilterObject> => {
  const parentItems = parseInitialParentIds(query.parentIds || '');
  const byParents = {
    productIds: [] as number[],
    cbedIds: [] as number[],
    detalIds: [] as number[]
  };

  for (const item of parentItems) {
    switch (item.type) {
      case EntityTypes.product:
        byParents.productIds.push(item.id);
        break;
      case EntityTypes.cbed:
        byParents.cbedIds.push(item.id);
        break;
      case EntityTypes.detal:
        byParents.detalIds.push(item.id);
        break;
    }
  }

  const userIdByProductionTask = Number(query.userIdByProductionTask);
  const orderIds = toNumberArray(query.ordersIds);

  return {
    assemblyType:
      query.assemblyType === AssembleIzdEnum.cbed ||
      query.assemblyType === AssembleIzdEnum.product
        ? query.assemblyType
        : AssembleIzdEnum.all,
    range: {
      start: query.rangeStart ? new Date(query.rangeStart) : null,
      end: query.rangeEnd ? new Date(query.rangeEnd) : null
    },
    typeOperationIds: toNumberArray(query.typeOperationIds),
    employeIds: toNumberArray(query.employeIds),
    byParents,
    byOrder: {
      customer:
        query.orderFilterType === OrderTypeEnum.buyer ||
        query.orderFilterType === OrderTypeEnum.sclad
          ? query.orderFilterType
          : null,
      orderId: orderIds.length ? orderIds : null
    },
    childrenByProductionTaskIds: toNumberArray(
      query.childrenByProductionTaskIds
    ),
    userByProductioinTask: {
      filterIt:
        !Number.isNaN(userIdByProductionTask) && userIdByProductionTask > 0,
      userId:
        !Number.isNaN(userIdByProductionTask) && userIdByProductionTask > 0
          ? userIdByProductionTask
          : 0,
      productionTaskIds: []
    },
    isReadnessToComplectation: query.isReadnessToComplectation === 'true'
  };
};

/**
 * Собирает parent-фильтр в сериализуемый вид для query.
 */
const serializeParents = (
  byParents: IFilterObject['byParents']
): string | undefined => {
  const parentIds: IParentItems[] = [
    ...byParents.cbedIds.map(id => ({
      id,
      type: EntityTypes.cbed as EntityTypes
    })),
    ...byParents.productIds.map(id => ({
      id,
      type: EntityTypes.product as EntityTypes
    })),
    ...byParents.detalIds.map(id => ({
      id,
      type: EntityTypes.detal as EntityTypes
    }))
  ];

  return parentIds.length ? JSON.stringify(parentIds) : undefined;
};

/**
 * Приводит фильтры онлайн-табло к query параметрам маршрута.
 */
export const buildOnlineBoardQueries = (
  options: IOnlineBoardQueryOptions
): Record<string, string | string[] | undefined> => {
  const { filters, searchString, orderType } = options;

  if (!filters) {
    return {
      q: searchString || undefined,
      orderType
    };
  }

  const orderIds = filters.byOrder.orderId
    ? Array.isArray(filters.byOrder.orderId)
      ? filters.byOrder.orderId
      : [filters.byOrder.orderId]
    : [];

  return {
    q: searchString || undefined,
    orderType,
    assemblyType:
      orderType === StockOrderType.ass &&
      filters.assemblyType &&
      filters.assemblyType !== AssembleIzdEnum.all
        ? filters.assemblyType
        : undefined,
    rangeStart: filters.range.start?.toString() || undefined,
    rangeEnd: filters.range.end?.toString() || undefined,
    typeOperationIds: filters.typeOperationIds?.length
      ? filters.typeOperationIds.map(String)
      : undefined,
    employeIds: filters.employeIds.length
      ? filters.employeIds.map(String)
      : undefined,
    parentIds: serializeParents(filters.byParents),
    ordersIds: orderIds.length ? orderIds.map(String) : undefined,
    orderFilterType:
      filters.byOrder.customer !== null
        ? String(filters.byOrder.customer)
        : undefined,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds.length
      ? filters.childrenByProductionTaskIds.map(String)
      : undefined,
    userIdByProductionTask: filters.userByProductioinTask.filterIt
      ? String(filters.userByProductioinTask.userId)
      : undefined,
    isReadnessToComplectation: filters.isReadnessToComplectation
      ? 'true'
      : undefined
  };
};

export { toNumberArray, toStringArray };

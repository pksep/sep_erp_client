import { RevisionEntityTypes } from '@pksep/zod-shared';
import type { RouteLocation } from 'vue-router';
import { getAppRouteNames } from '@/router/routes/apps';

export const revisionTypeNames: Record<RevisionEntityTypes, string> = {
  material: 'Материал',
  detal: 'Деталь',
  cbed: 'Сборка',
  product: 'Изделие',
  instrument: 'Инструмент',
  equipment: 'Оборудование',
  inventary: 'Техника и инвентарь'
};

export const revisionActions = {
  'write-off': 'Списать',
  increase: 'Увеличить'
};

/** Обычная ссылка и неизвестное действие открывают форму в режиме списания. */
export function revisionAction(value: unknown): keyof typeof revisionActions {
  return value === 'increase' ? 'increase' : 'write-off';
}

/** Старые ссылки с одним номером открывают материал. */
export function revisionType(value: unknown): RevisionEntityTypes | undefined {
  return Object.values(RevisionEntityTypes).find(type => type === value);
}

/** В заполненной форме заголовок показывает тип выбранного объекта. */
export function getAppsPageTitle(
  route: Pick<RouteLocation, 'name' | 'meta' | 'params'>
): string {
  if (
    route.name === getAppRouteNames(route.meta).entry &&
    route.params.materialId
  ) {
    return revisionTypeNames[
      revisionType(route.params.entityType) ?? RevisionEntityTypes.material
    ];
  }

  return route.meta.title ?? '';
}

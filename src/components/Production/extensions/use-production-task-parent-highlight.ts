import useProductionTask from '@/api/production-task';
import type { IProductionTaskHighlightEntity } from '../interface/parent-highlight';
import { isAbortError, showMessage } from '@/utils';
import { EntityTypes } from '@pksep/zod-shared';
import { onScopeDispose, readonly, ref, watch, type Ref } from 'vue';

/** Загружает родителей ребёнка только для визуального выделения в открытом ПЗ. */
export function useProductionTaskParentHighlight(
  source: () => IProductionTaskHighlightEntity | null | undefined,
  productionTaskId: () => number | null | undefined,
  isOpen: () => boolean
): Readonly<Ref<readonly IProductionTaskHighlightEntity[]>> {
  const { fetchProductionTasksByFirstLevelParents } = useProductionTask();
  const highlighted = ref<IProductionTaskHighlightEntity[]>([]);
  const sourceTypes = new Map<string, EntityTypes>([
    ['cbed', EntityTypes.cbed],
    ['detal', EntityTypes.detal],
    ['material', EntityTypes.material]
  ]);
  let requestVersion = 0;

  watch(
    [
      isOpen,
      productionTaskId,
      () => source()?.entityId,
      () => source()?.entityType
    ],
    async ([open, taskId, entityId, type]): Promise<void> => {
      const version = ++requestVersion;
      highlighted.value = [];
      const entityType = sourceTypes.get(type || '');

      // Обычное открытие ПЗ и корневое изделие не требуют поиска родителей.
      if (!open || !taskId || !entityId || !entityType) return;

      try {
        const parents = await fetchProductionTasksByFirstLevelParents({
          entityId,
          entityType
        });

        // Поздний ответ не должен выделить строки другого ПЗ или ребёнка.
        if (version !== requestVersion) return;

        highlighted.value = (parents || []).flatMap(parent =>
          parent.id === taskId &&
          parent.parentEntityId &&
          parent.parentEntityType
            ? [
                {
                  entityId: parent.parentEntityId,
                  entityType: parent.parentEntityType
                }
              ]
            : []
        );
      } catch (error) {
        if (version !== requestVersion || isAbortError(error)) return;

        // Ошибка выделения не блокирует просмотр и редактирование самого ПЗ.
        showMessage(
          '',
          'Не удалось определить родителей для выделения строк',
          'w'
        );
      }
    },
    { immediate: true }
  );

  onScopeDispose((): void => {
    // Инвалидируем запрос при окончательном закрытии компонента.
    requestVersion += 1;
  });

  return readonly(highlighted);
}

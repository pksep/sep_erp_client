import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { EntityTypes } from '@pksep/zod-shared';
import { useProductionTaskParentHighlight } from '@/components/Production/extensions/use-production-task-parent-highlight';
import type { IProductionTaskHighlightEntity } from '@/components/Production/interface/parent-highlight';

const api = vi.hoisted(() => ({ parents: vi.fn(), message: vi.fn() }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchProductionTasksByFirstLevelParents: api.parents
  })
}));
vi.mock('@/utils', () => ({
  isAbortError: (): boolean => false,
  showMessage: api.message
}));

const scopes: ReturnType<typeof effectScope>[] = [];

/** Создаёт открываемую карточку с независимыми источником и выбранным ПЗ. */
function createHighlight(
  sourceValue: IProductionTaskHighlightEntity | null = {
    entityId: 42,
    entityType: 'detal'
  }
): {
  source: ReturnType<typeof ref<IProductionTaskHighlightEntity | null>>;
  taskId: ReturnType<typeof ref<number>>;
  open: ReturnType<typeof ref<boolean>>;
  highlighted: ReturnType<typeof useProductionTaskParentHighlight>;
} {
  const source = ref(sourceValue);
  const taskId = ref(995);
  const open = ref(true);
  const scope = effectScope();
  scopes.push(scope);
  const highlighted = scope.run(() =>
    useProductionTaskParentHighlight(
      () => source.value,
      () => taskId.value,
      () => open.value
    )
  );

  if (!highlighted) throw new Error('Не создано выделение родителей');

  return { source, taskId, open, highlighted };
}

beforeEach((): void => {
  api.parents.mockReset().mockResolvedValue([]);
  api.message.mockReset();
});

afterEach((): void => {
  // Закрываем наблюдателей, чтобы ответы не переходили в следующую карточку.
  scopes.splice(0).forEach(scope => scope.stop());
});

describe('Выделение родителей в производственном задании', (): void => {
  it.each(['cbed', 'detal', 'material'] as const)(
    'использует серверные связи %s и выделяет всех родителей только выбранного ПЗ',
    async (entityType): Promise<void> => {
      api.parents.mockResolvedValue([
        { id: 995, parentEntityId: 10, parentEntityType: EntityTypes.cbed },
        { id: 995, parentEntityId: 10, parentEntityType: EntityTypes.product },
        { id: 967, parentEntityId: 30, parentEntityType: EntityTypes.cbed },
        { id: 995 }
      ]);
      const state = createHighlight({ entityId: 42, entityType });
      await flushPromises();

      expect(api.parents).toHaveBeenCalledWith({ entityId: 42, entityType });
      expect(state.highlighted.value).toEqual([
        { entityId: 10, entityType: EntityTypes.cbed },
        { entityId: 10, entityType: EntityTypes.product }
      ]);
    }
  );

  it('не загружает и не выделяет родителей при обычном открытии ПЗ', async (): Promise<void> => {
    const state = createHighlight(null);
    await flushPromises();
    expect(api.parents).not.toHaveBeenCalled();
    expect(state.highlighted.value).toEqual([]);
  });

  it('очищает выделение при смене ребёнка и игнорирует запоздавший ответ прежнего', async (): Promise<void> => {
    let finishOld!: (value: object[]) => void;
    api.parents.mockReturnValueOnce(
      new Promise<object[]>(resolve => {
        finishOld = resolve;
      })
    );
    const state = createHighlight();
    state.source.value = { entityId: 43, entityType: 'cbed' };
    api.parents.mockResolvedValueOnce([
      { id: 995, parentEntityId: 20, parentEntityType: EntityTypes.product }
    ]);
    await flushPromises();
    finishOld([
      { id: 995, parentEntityId: 10, parentEntityType: EntityTypes.cbed }
    ]);
    await flushPromises();
    expect(state.highlighted.value).toEqual([
      { entityId: 20, entityType: EntityTypes.product }
    ]);

    state.source.value = null;
    await nextTick();
    expect(state.highlighted.value).toEqual([]);
  });

  it.each(['close', 'task', 'unmount'] as const)(
    'не применяет поздний ответ после %s',
    async (action): Promise<void> => {
      let finish!: (value: object[]) => void;
      api.parents.mockReturnValueOnce(
        new Promise<object[]>(resolve => {
          finish = resolve;
        })
      );
      const state = createHighlight();

      if (action === 'close') state.open.value = false;
      if (action === 'task') state.taskId.value = 967;
      if (action === 'unmount') scopes[0].stop();
      await nextTick();
      finish([
        { id: 995, parentEntityId: 10, parentEntityType: EntityTypes.cbed }
      ]);
      await flushPromises();

      expect(state.highlighted.value).toEqual([]);
    }
  );

  it('сбрасывает рамку при ошибке без блокировки карточки ПЗ', async (): Promise<void> => {
    api.parents.mockRejectedValue(new Error('Ошибка чтения родителей'));
    const state = createHighlight();
    await flushPromises();

    expect(state.highlighted.value).toEqual([]);
    expect(api.message).toHaveBeenCalledOnce();
    expect(state.open.value).toBe(true);
  });
});

import { onMounted, onUnmounted, ref, watch } from 'vue';
import useEquipment from '@/api/equipment';
import useUsers from '@/api/users';
import useOperation from '@/api/operation';
import useProductionTask from '@/api/production-task';
import { showMessage } from '@/utils/helpers/show-message';
import type { IGetByUser, ModelEquipment, ModelUser } from '@pksep/zod-shared';
import { equipmentPosition } from './equipment-activity';
import type {
  EquipmentQueuePosition,
  ProductionModelData,
  ProductionModelDataOptions,
  ProductionModelOperation,
  QueuePosition,
  StationQueue
} from './interface';

/** Плановое назначение не интерпретируется как подтверждённый фактический старт. */
const userPosition = (item: IGetByUser, index: number): QueuePosition => ({
  key: `${item.productionTaskId}-${item.productionItemId}-${index}`,
  taskId: item.productionTaskId,
  name: item.entity?.name || 'Изделие',
  designation: item.entity?.designation || '',
  operation: String(item.mainOperation?.name ?? ''),
  remaining: item.remainingByProductionTask
});

/** Читает справочники и очереди существующими API, не меняя задания и общие stores. */
export const useProductionModelData = (
  options: ProductionModelDataOptions
): ProductionModelData => {
  const equipment = ref<ModelEquipment[]>([]);
  const users = ref<ModelUser[]>([]);
  const operations = ref<ProductionModelOperation[]>([]);
  const queues = ref<Record<string, StationQueue>>({});
  const catalogsLoading = ref(false);
  const catalogsError = ref(false);
  const refreshing = ref(false);
  const tasks = useProductionTask();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  let generation = 0;

  /** Не очищает уже показанные справочники при временном отказе API. */
  const loadCatalogs = async (): Promise<void> => {
    if (catalogsLoading.value) return;

    catalogsLoading.value = true;
    catalogsError.value = false;

    try {
      const result = await Promise.all([
        useEquipment().fetchAllEquipment(true),
        useUsers().fetchGetAllUsers({
          light: true,
          includeRole: false,
          checkedCache: false
        }),
        // Штатный полный справочник содержит связи типов операций с оборудованием.
        useOperation().getAllTypeOperations(false)
      ]);

      if (disposed) return;
      if (result.some(items => !Array.isArray(items)))
        throw new Error('Не получены справочники');

      [equipment.value, users.value, operations.value] = result;
    } catch {
      if (disposed) return;

      catalogsError.value = true;
      showMessage(
        '',
        'Справочники не загрузились. Показанная планировка сохранена. Повторите загрузку справочников.',
        'e'
      );
    } finally {
      catalogsLoading.value = false;
    }
  };

  /** Одна следующая итерация после завершения предыдущей: запросы не накапливаются. */
  const schedule = (): void => {
    clearTimeout(timer);
    if (!disposed) timer = setTimeout(() => void refresh(), 60000);
  };

  /** Читает оба раздела и все страницы: начало вчера или позиция после 50-й не означают простой. */
  const loadEquipmentQueue = async (
    equipmentId: number,
    revision: number
  ): Promise<EquipmentQueuePosition[]> => {
    const positions: EquipmentQueuePosition[] = [];

    for (const isShowCbed of [false, true]) {
      let loaded = 0;
      let count = 0;
      let page = 0;

      do {
        if (disposed || generation !== revision || !options.canViewTasks.value)
          throw new Error('Загрузка очереди отменена');

        // Без фильтра начала за сегодня сохраняются переходящие и просроченные ПЗ.
        const result = await tasks.fetchGetTaskByEquipment({
          equipmentId,
          taskId: null,
          page,
          sort: [],
          range: null,
          isShowCbed
        });

        if (
          !Array.isArray(result?.positions) ||
          !('count' in result) ||
          typeof result.count !== 'number' ||
          !Number.isSafeInteger(result.count) ||
          result.count < 0
        )
          throw new Error('Не получена полная очередь оборудования');

        if (page > 0 && count !== result.count)
          throw new Error('Очередь изменилась во время загрузки');

        count = result.count;
        if (!result.positions.length && loaded < count)
          throw new Error('Очередь изменилась во время загрузки');

        positions.push(
          ...result.positions.map((item, index) =>
            equipmentPosition(item, loaded + index)
          )
        );
        loaded += result.positions.length;
        page += 1;
      } while (loaded < count);
    }

    // При изменении пагинации дубликаты не создают видимость нескольких текущих работ.
    return [
      ...new Map(positions.map(position => [position.key, position])).values()
    ];
  };

  /** Не более двух одновременно обрабатываемых мест; в фоновой вкладке опрос остановлен. */
  const refresh = async (): Promise<void> => {
    if (disposed || refreshing.value) return;
    clearTimeout(timer);

    if (document.hidden || !options.canViewTasks.value) {
      schedule();
      return;
    }

    refreshing.value = true;
    const revision = generation;
    const pending = options.stations.value
      .filter(station => station.equipmentId || station.userId)
      .map(station => ({ ...station }));
    const today = new Date();
    const range = { start: today, end: today };
    // Одинаковый исполнитель на нескольких местах запрашивается один раз за цикл.
    const userRequests = new Map<number, Promise<IGetByUser[]>>();

    /** Читает очереди последовательно внутри места, не создавая всплеск нагрузки. */
    const worker = async (): Promise<void> => {
      while (pending.length && !disposed && generation === revision) {
        const station = pending.shift();
        if (!station) return;

        const previous = queues.value[station.id];
        const queue: StationQueue = {
          equipment: previous?.equipment ?? [],
          user: previous?.user ?? [],
          equipmentError: false,
          userError: false,
          updatedAt: null
        };

        if (station.equipmentId) {
          try {
            queue.equipment = await loadEquipmentQueue(
              station.equipmentId,
              revision
            );
          } catch {
            queue.equipmentError = true;
          }
        }

        if (station.userId && !disposed && generation === revision) {
          try {
            let request = userRequests.get(station.userId);
            if (!request) {
              request = tasks
                .fetchGetTaskByUser({
                  userId: station.userId,
                  taskId: null,
                  page: 0,
                  sort: [],
                  range
                })
                .then(result => {
                  if (!Array.isArray(result?.positions))
                    throw new Error('Не получена очередь');

                  return result.positions;
                });
              userRequests.set(station.userId, request);
            }

            queue.user = (await request).map(userPosition);
          } catch {
            queue.userError = true;
          }
        }

        if (!disposed && generation === revision) {
          queue.updatedAt = new Date().toISOString();
          queues.value = { ...queues.value, [station.id]: queue };
        }
      }
    };

    try {
      await Promise.all([worker(), worker()]);
    } finally {
      refreshing.value = false;
      if (generation !== revision && !disposed) void refresh();
      else schedule();
    }
  };

  /** После возврата к карте сразу обновляет устаревшие назначения. */
  const onVisibility = (): void => {
    if (!document.hidden) void refresh();
  };

  watch(
    [
      () =>
        options.stations.value
          .map(
            station =>
              `${station.id}:${station.equipmentId}:${station.userId}:${station.taskScope}`
          )
          .join('|'),
      () => options.canViewTasks.value
    ],
    () => {
      generation += 1;
      queues.value = {};
      void refresh();
    }
  );

  onMounted(() => {
    void loadCatalogs();
    void refresh();
    document.addEventListener('visibilitychange', onVisibility);
  });

  onUnmounted(() => {
    disposed = true;
    generation += 1;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisibility);
  });

  return {
    equipment,
    users,
    operations,
    catalogsLoading,
    catalogsError,
    queues,
    refreshing,
    refresh,
    loadCatalogs
  };
};

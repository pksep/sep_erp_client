import type { ProductionStation } from '@pksep/zod-shared/dist/production-model';
import type {
  EquipmentQueuePosition,
  ProductionModelEquipmentPosition,
  StationActivity,
  StationQueue
} from './interface';

/** Нормализует только представление серверной даты, не рассчитывая сроки заново. */
const queueDate = (value: string | Date | null | undefined): string | null => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
};

/** Использует те же поля изображения и дат, что таблица «ПЗ по оборудованию». */
export const equipmentPosition = (
  item: ProductionModelEquipmentPosition,
  index: number
): EquipmentQueuePosition => ({
  key: `${item.operationPosType}-${item.productionTaskId}-${item.operationPostionsId ?? index}`,
  taskId: item.productionTaskId,
  name: item.mainEntity?.name || 'Изделие',
  designation: item.mainEntity?.designation || '',
  image: item.mainEntity?.avaPath || '',
  operation: String(item.mainOperation?.name ?? ''),
  remaining: item.remainingByProductionTask,
  startTime: queueDate(item.startTime),
  calculatedCreateTime: queueDate(item.calculatedCreateTime)
});

/** Плановый интервал не является подтверждением фактической работы станка. */
const hasInterval = (position: EquipmentQueuePosition): boolean =>
  Boolean(
    position.startTime &&
      position.calculatedCreateTime &&
      Date.parse(position.calculatedCreateTime) > Date.parse(position.startTime)
  );

/** Определяет занятость по плану; неполные/устаревшие данные не считаются простоем. */
export const getStationActivity = (
  station: ProductionStation,
  queue: StationQueue | undefined,
  canView: boolean,
  now: number
): StationActivity => {
  const base: StationActivity = {
    status: 'unknown',
    label: 'Нет привязки',
    description: 'Это место не связано с оборудованием из базы.',
    positionLabel: 'Первая в очереди',
    position: null,
    queue: [],
    href: null
  };

  if (!station.equipmentId) return base;
  if (!canView)
    return {
      ...base,
      label: 'Нет доступа к ПЗ',
      description: 'Недостаточно прав для просмотра очереди.'
    };

  base.href = `/production/production-task/task-by-equipment/null/${station.equipmentId}`;
  if (!queue)
    return {
      ...base,
      status: 'loading',
      label: 'Загрузка ПЗ…',
      description: 'Получаем очередь оборудования.'
    };

  const pending = queue.equipment.filter(position => position.remaining > 0);
  base.position = pending[0] ?? null;
  // Превью сохраняет порядок ПЗ, включая последние данные при ошибке обновления.
  base.queue = pending;

  if (queue.equipmentError)
    return {
      ...base,
      label: 'ПЗ недоступны',
      description:
        'Не удалось обновить очередь. Показаны последние полученные данные.',
      positionLabel: 'Последние данные'
    };

  const updatedAt = queue.updatedAt ? Date.parse(queue.updatedAt) : NaN;
  if (!Number.isFinite(updatedAt) || now - updatedAt > 120000)
    return {
      ...base,
      label: 'ПЗ устарели',
      description:
        'Ожидаем обновления очереди. Статус занятости пока неизвестен.',
      positionLabel: 'Последние данные'
    };

  const current = pending.filter(
    position =>
      hasInterval(position) &&
      Date.parse(position.startTime ?? '') <= now &&
      now < Date.parse(position.calculatedCreateTime ?? '')
  );

  if (current.length)
    return {
      ...base,
      status: 'busy',
      label: 'В работе по плану',
      description:
        current.length > 1
          ? `В текущий интервал попадают ${current.length} операции. Показана первая в очереди; фактический запуск не подтверждён.`
          : 'Текущее время входит в плановый интервал операции. Фактический запуск не подтверждён.',
      positionLabel: 'Текущая операция по плану',
      position: current[0]
    };

  if (
    pending.some(position => !hasInterval(position)) ||
    queue.equipment.some(position => !Number.isFinite(position.remaining))
  )
    return {
      ...base,
      label: 'Нет данных о сроках',
      description:
        'У незавершённой операции отсутствуют корректные даты. Простой не определён.'
    };

  return {
    ...base,
    status: 'idle',
    label: 'Простой по плану',
    description: pending.length
      ? 'Сейчас нет незавершённой операции в плановом интервале. Показана первая позиция очереди; фактическая занятость неизвестна.'
      : 'В очереди нет незавершённых операций.'
  };
};

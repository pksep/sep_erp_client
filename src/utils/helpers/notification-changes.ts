import type {
  INotificationChangeBlock,
  NotificationDiffType
} from '@/types/notification';

const NOTIFICATION_CHANGE_TYPE_PRIORITY: Record<NotificationDiffType, number> =
  {
    add: 0,
    remove: 1,
    update: 2
  };

/**
 * Возвращает приоритет типа изменения для сортировки блоков уведомления.
 *
 * @param type Тип изменения уведомления.
 * @returns Числовой приоритет, где меньшее значение показывается раньше.
 */
const getNotificationChangeTypePriority = (
  type: NotificationDiffType
): number => {
  return NOTIFICATION_CHANGE_TYPE_PRIORITY[type] ?? Number.MAX_SAFE_INTEGER;
};

/**
 * Сортирует блоки изменений так, чтобы сначала шли добавления и удаления,
 * а изменения полей отображались после них.
 *
 * @param changes Исходный массив блоков изменений уведомления.
 * @returns Новый массив блоков в порядке `add -> remove -> update`.
 */
export const sortNotificationChanges = (
  changes?: INotificationChangeBlock[] | null
): INotificationChangeBlock[] => {
  if (!changes?.length) {
    return [];
  }

  return changes
    .map((change, index) => ({
      change,
      index
    }))
    .sort((left, right) => {
      const priorityDiff =
        getNotificationChangeTypePriority(left.change.type) -
        getNotificationChangeTypePriority(right.change.type);

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      return left.index - right.index;
    })
    .map(item => item.change);
};

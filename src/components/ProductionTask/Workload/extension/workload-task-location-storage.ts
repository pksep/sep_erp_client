import type { IWorkloadTaskLocation } from '../interface';

const STORAGE_KEY_PREFIX = 'production-workload-task-location:executer';

/** Читает последнее расположение задачи исполнителя выбранной строки ERP. */
export function readWorkloadTaskLocation(
  executerId: number | null | undefined
): IWorkloadTaskLocation | null {
  // Без исполнителя строки расположение нельзя привязать к конкретному сотруднику.
  if (!Number.isSafeInteger(executerId) || !executerId || executerId <= 0)
    return null;

  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(`${STORAGE_KEY_PREFIX}:${executerId}`) || 'null'
    );

    // Повреждённая или устаревшая запись оставляет поля выбора пустыми.
    if (
      typeof stored !== 'object' ||
      stored === null ||
      !('projectId' in stored) ||
      !('boardId' in stored) ||
      typeof stored.projectId !== 'number' ||
      typeof stored.boardId !== 'number' ||
      !Number.isSafeInteger(stored.projectId) ||
      !Number.isSafeInteger(stored.boardId) ||
      stored.projectId <= 0 ||
      stored.boardId <= 0
    )
      return null;

    const location: IWorkloadTaskLocation = {
      projectId: stored.projectId,
      boardId: stored.boardId
    };

    // Старые записи и некорректная колонка сохраняют доступный выбор проекта и доски.
    if (
      'columnId' in stored &&
      typeof stored.columnId === 'number' &&
      Number.isSafeInteger(stored.columnId) &&
      stored.columnId > 0
    ) {
      location.columnId = stored.columnId;
    }

    return location;
  } catch {
    // Настройки браузера и ошибка JSON не блокируют создание задачи.
    return null;
  }
}

/** Запоминает проект, доску и колонку успешного создания из таблицы загрузки. */
export function rememberWorkloadTaskLocation(
  executerId: number | null | undefined,
  location: IWorkloadTaskLocation
): void {
  // Используем ERP ID строки, независимо от аккаунта, открывшего форму.
  if (!Number.isSafeInteger(executerId) || !executerId || executerId <= 0)
    return;

  try {
    localStorage.setItem(
      `${STORAGE_KEY_PREFIX}:${executerId}`,
      JSON.stringify({
        projectId: location.projectId,
        boardId: location.boardId,
        columnId: location.columnId
      })
    );
  } catch {
    // Ошибка локального хранилища не отменяет уже созданную задачу.
  }
}

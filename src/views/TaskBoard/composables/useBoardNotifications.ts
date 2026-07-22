import { useNotificationsStore } from '@/stores/notifications';

let lastBoardNotificationId = 0;

/** Возвращает уникальный числовой id даже для уведомлений в одной миллисекунде. */
function getNextBoardNotificationId(): number {
  // Date.now может совпасть у параллельных завершившихся запросов.
  lastBoardNotificationId = Math.max(Date.now(), lastBoardNotificationId + 1);
  return lastBoardNotificationId;
}

export function useBoardNotifications() {
  const notificationsStore = useNotificationsStore();

  function showError(message: string) {
    notificationsStore.addUserActionNotified({
      id: getNextBoardNotificationId(),
      title: 'Ошибка',
      message,
      type: 'e'
    });
  }

  function showSuccess(message: string) {
    notificationsStore.addUserActionNotified({
      id: getNextBoardNotificationId(),
      title: 'Успешно',
      message,
      type: 's'
    });
  }

  function showWarning(message: string) {
    notificationsStore.addUserActionNotified({
      id: getNextBoardNotificationId(),
      title: 'Внимание',
      message,
      type: 'w'
    });
  }

  function showWarnings(messages?: string[]) {
    messages?.forEach(showError);
  }

  return {
    showError,
    showSuccess,
    showWarning,
    showWarnings
  };
}

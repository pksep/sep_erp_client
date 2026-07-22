import { useNotificationsStore } from '@/stores/notifications';

export function useBoardNotifications() {
  const notificationsStore = useNotificationsStore();

  function showError(message: string) {
    notificationsStore.addUserActionNotified({
      id: Date.now(),
      title: 'Ошибка',
      message,
      type: 'e'
    });
  }

  function showSuccess(message: string) {
    notificationsStore.addUserActionNotified({
      id: Date.now(),
      title: 'Успешно',
      message,
      type: 's'
    });
  }

  function showWarning(message: string) {
    notificationsStore.addUserActionNotified({
      id: Date.now(),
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

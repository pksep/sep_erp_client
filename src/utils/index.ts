import { v4 } from 'uuid';
import { useNotificationsStore } from '@/stores/notifications';

const showMessage = (
  title: string,
  message: string,
  type = 'i',
  id = v4()
): void => {
  const notificationStore = useNotificationsStore();

  if (message) {
    let messageType;
    switch (type) {
      case 'w':
        messageType = 'Предупреждение';
        break;
      case 'e':
        messageType = 'Ошибка';
        break;
      case 's':
        messageType = 'Успешно';
        break;
      case 'i':
      default:
        messageType = 'Уведомление';
        break;
    }

    notificationStore.addUserActionNotified({
      title: title || messageType,
      message,
      type,
      id
    });
  }
};

const toPascalCase = (input: string): string => {
  return input
    .split(/[^a-zA-Z0-9]+/)
    .map(word => {
      if (word.length > 0) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      }
      return '';
    })
    .join('');
};

export { showMessage, toPascalCase };

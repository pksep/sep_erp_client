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
    let messageType: string;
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

const checkIsArrayExist = (arr: any[]): boolean =>
  arr.map(el => el?.length).reduce((acc, a) => acc + a, 0) > 0;

export { showMessage, checkIsArrayExist };

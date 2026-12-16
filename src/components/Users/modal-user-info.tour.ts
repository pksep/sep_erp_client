import type { TourStep } from '@/stores/onboarding';

/**
 * @title Информация о пользователе
 * @type Modal
 */
export const modalUserInfoTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Main"]' },
    content: {
      title: 'Информация о пользователе',
      description:
        'В карточке можно посмотреть сведения о сотруднике и найти его контактные данные.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Avatar"]' },
    content: {
      title: 'Фото профиля',
      description: 'Фото сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Name"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-LastOnline"]' },
    content: {
      title: 'Был в сети',
      description: 'Дата и время последнего посещения системы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Position"]' },
    content: {
      title: 'Должность',
      description: 'Должность сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Contacts"]' },
    content: {
      title: 'Контактные данные',
      description:
        'В таблице указаны табельный номер, логин и доступные способы связи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-PersonnelNumber"]' },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Login"]' },
    content: {
      title: 'Логин',
      description: 'Имя пользователя для входа в систему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Phone"]' },
    content: {
      title: 'Телефон',
      description: 'Номер телефона сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Email"]' },
    content: {
      title: 'Эл. почта',
      description: 'Адрес электронной почты сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Telegram"]' },
    content: {
      title: 'Телеграм',
      description: 'Контакт сотрудника в Telegram.'
    }
  }
];

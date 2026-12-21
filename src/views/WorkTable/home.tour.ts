import { TourStep } from '@/stores/onboarding';

export const homeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="WorkTable-Main"]' },
    content: {
      title: 'Главная страница',
      description: 'Добро пожаловать на главную страницу "План по операциям".'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkTable-Switch"]' },
    content: {
      title: 'Тип производства',
      description: 'Переключает тип операций между металлообработкой и сборкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkTable-Card"]' },
    content: {
      title: 'Карточки операций',
      description:
        'По нажатию на карточку операции открывается список заданий по ней.'
    }
  }
];

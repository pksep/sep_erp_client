import { TourStep } from '@/stores/onboarding';

export const homeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="WorkTable-Main"]' },
    content: {
      title: 'План по операциям',
      description:
        'Добро пожаловать на главную страницу "План по операциям". Здесь вы можете выбрать производственный участок для работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkTable-Switch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Используйте переключатель для выбора типа работ: Металлообработка или Сборка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkTable-Card"]' },
    content: {
      title: 'Карточки операций',
      description:
        'Выберите карточку с нужной операцией, чтобы перейти к списку заданий для этого участка.'
    }
  }
];

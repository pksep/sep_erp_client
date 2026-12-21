import type { TourStep } from '@/stores/onboarding';

/**
 * @title Присвоить файл
 * @type Modal
 */
export const fileAssignTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="FileAssign-Main"]' },
    content: {
      title: 'Присвоить',
      description:
        'В карточке можно связать выбранный файл с объектом из справочника ERP.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileAssign-ObjectTypes"]' },
    content: {
      title: 'Тип объекта',
      description:
        'Кнопка выбранного типа открывает соответствующий справочник. После подтверждения выбора файл прикрепляется к указанному объекту. Доступные кнопки зависят от прав.'
    }
  }
];

import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список комплектов
 * @type Modal
 */
export const modalKitsListTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalKitsList-Main"]' },
    content: {
      title: 'Список комплектов',
      description: 'Основные элементы модального окна «Список комплектов».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalKitsList-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalKitsList-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Zakaza-3"]' },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Sobrano-4"]' },
    content: {
      title: 'Собрано',
      description: 'скомплектовано по текущей сборке'
    }
  },
  {
    attachTo: { element: '[data-tour-id="KitsListTable-Column-Sotrudnik-5"]' },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="KitsListTable-Column-KolVoNaOtgruzku-6"]'
    },
    content: {
      title: 'Кол-во на отгрузку',
      description: 'Кол-во на отгрузку для текущей записи.'
    }
  }
];
